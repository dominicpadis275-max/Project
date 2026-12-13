import { Router } from "express";
import { pool } from "../db.js";
import { validateBorrowing, isId, daysBetween, LOAN_DAYS } from "../validate.js";

const router = Router();

// One borrowing with the names from the lookup tables and its items.
const SELECT_BORROWING = `
  SELECT b.id, b.borrower_id, b.staff_id, b.borrow_date, b.due_date, b.status,
         br.full_name AS borrower_name, br.borrower_type, s.full_name AS staff_name,
         r.return_date, r.equipment_condition,
         (SELECT COALESCE(json_agg(json_build_object(
                   'equipment_id', e.id, 'name', e.name, 'quantity', d.quantity) ORDER BY e.name), '[]')
            FROM borrowing_details d
            JOIN equipment e ON e.id = d.equipment_id
           WHERE d.borrowing_id = b.id) AS items
  FROM borrowings b
  JOIN borrowers br ON br.id = b.borrower_id
  JOIN staff s ON s.id = b.staff_id
  LEFT JOIN return_records r ON r.borrowing_id = b.id`;

const notFound = (res) => res.status(404).json({ error: "Borrowing not found" });

const badRequest = (res, fields) =>
  res.status(400).json({
    error: "Please fix the highlighted fields",
    errors: Object.values(fields),
    fields,
  });

// GET /api/borrowings?q=&status=
router.get("/", async (req, res) => {
  const q = String(req.query.q || "").trim();
  const status = String(req.query.status || "");
  const values = [];
  const where = [];

  if (q) {
    values.push(`%${q}%`);
    const p = `$${values.length}`; // only the placeholder number goes into the SQL text
    where.push(`(br.full_name ILIKE ${p} OR EXISTS (
      SELECT 1 FROM borrowing_details d JOIN equipment e ON e.id = d.equipment_id
      WHERE d.borrowing_id = b.id AND e.name ILIKE ${p}))`);
  }
  if (status === "Returned") where.push("b.status = 'Returned'");
  if (status === "Borrowed")
    where.push("b.status = 'Borrowed' AND b.due_date >= (NOW() AT TIME ZONE 'Asia/Manila')::date");
  if (status === "Overdue")
    where.push("b.status = 'Borrowed' AND b.due_date < (NOW() AT TIME ZONE 'Asia/Manila')::date");

  const sql = `${SELECT_BORROWING}
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY b.borrow_date DESC, b.id DESC`;

  try {
    const { rows } = await pool.query(sql, values);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load the borrowings" });
  }
});

// GET /api/borrowings/:id
router.get("/:id", async (req, res) => {
  if (!isId(req.params.id)) return notFound(res);
  try {
    const { rows } = await pool.query(`${SELECT_BORROWING} WHERE b.id = $1`, [req.params.id]);
    if (rows.length === 0) return notFound(res);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load the borrowing" });
  }
});

// Rules that need the database: borrower, staff, loan limit and stock.
async function checkAgainstDatabase(client, body, borrowingId) {
  const fields = {};
  const { borrower_id, staff_id, borrow_date, due_date, status, equipment_condition, items } = body;

  const borrower = await client.query("SELECT borrower_type FROM borrowers WHERE id = $1", [borrower_id]);
  if (borrower.rowCount === 0) {
    fields.borrower_id = "Borrower does not exist";
  } else {
    const type = borrower.rows[0].borrower_type;
    if (daysBetween(borrow_date, due_date) > LOAN_DAYS[type])
      fields.due_date = `A ${type} can borrow for at most ${LOAN_DAYS[type]} days`;
  }

  const staff = await client.query("SELECT 1 FROM staff WHERE id = $1", [staff_id]);
  if (staff.rowCount === 0) fields.staff_id = "Staff member does not exist";

  // A record that keeps units out of stock must not exceed what is available.
  const holdsStock = status === "Borrowed" || equipment_condition !== "Good";

  // Lock rows in id order so two people cannot borrow the last unit at the same time.
  const sorted = [...items].sort((a, b) => a.equipment_id - b.equipment_id);
  for (const item of sorted) {
    const found = await client.query("SELECT name, quantity FROM equipment WHERE id = $1 FOR UPDATE", [
      item.equipment_id,
    ]);
    if (found.rowCount === 0) {
      fields.items = "Selected equipment does not exist";
      continue;
    }
    if (!holdsStock) continue;

    const used = await client.query(
      `SELECT COALESCE(SUM(d.quantity), 0)::int AS total
       FROM borrowing_details d
       JOIN borrowings b ON b.id = d.borrowing_id
       LEFT JOIN return_records r ON r.borrowing_id = b.id
       WHERE d.equipment_id = $1 AND b.id <> $2
         AND (b.status = 'Borrowed' OR r.equipment_condition IN ('Damaged', 'Lost'))`,
      [item.equipment_id, borrowingId]
    );
    const available = found.rows[0].quantity - used.rows[0].total;
    if (Number(item.quantity) > available)
      fields.items = `Only ${Math.max(available, 0)} "${found.rows[0].name}" available`;
  }

  return fields;
}

// Writes the items and the return record that belong to one borrowing.
async function saveChildren(client, borrowingId, body) {
  await client.query("DELETE FROM borrowing_details WHERE borrowing_id = $1", [borrowingId]);
  for (const item of body.items) {
    await client.query(
      "INSERT INTO borrowing_details (borrowing_id, equipment_id, quantity) VALUES ($1, $2, $3)",
      [borrowingId, item.equipment_id, item.quantity]
    );
  }
  await client.query("DELETE FROM return_records WHERE borrowing_id = $1", [borrowingId]);
  if (body.status === "Returned") {
    await client.query(
      "INSERT INTO return_records (borrowing_id, return_date, equipment_condition) VALUES ($1, $2, $3)",
      [borrowingId, body.return_date, body.equipment_condition]
    );
  }
}

// Shared by POST and PUT. Everything is saved, or nothing is (a transaction).
async function saveBorrowing(req, res, id) {
  const body = req.body || {};
  const errors = validateBorrowing(body);
  if (Object.keys(errors).length) return badRequest(res, errors);

  const { borrower_id, staff_id, borrow_date, due_date, status } = body;
  const values = [borrower_id, staff_id, borrow_date, due_date, status];
  let client;
  try {
    client = await pool.connect();
    await client.query("BEGIN");

    if (id) {
      const existing = await client.query("SELECT 1 FROM borrowings WHERE id = $1 FOR UPDATE", [id]);
      if (existing.rowCount === 0) {
        await client.query("ROLLBACK");
        return notFound(res);
      }
    }

    const fields = await checkAgainstDatabase(client, body, id || 0);
    if (Object.keys(fields).length) {
      await client.query("ROLLBACK");
      return badRequest(res, fields);
    }

    const result = id
      ? await client.query(
          `UPDATE borrowings SET borrower_id = $1, staff_id = $2, borrow_date = $3,
             due_date = $4, status = $5 WHERE id = $6 RETURNING id`,
          [...values, id]
        )
      : await client.query(
          `INSERT INTO borrowings (borrower_id, staff_id, borrow_date, due_date, status)
           VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          values
        );
    const savedId = result.rows[0].id;
    await saveChildren(client, savedId, body);
    const { rows } = await client.query(`${SELECT_BORROWING} WHERE b.id = $1`, [savedId]);

    await client.query("COMMIT");
    res.status(id ? 200 : 201).json(rows[0]);
  } catch (err) {
    await client?.query("ROLLBACK").catch(() => {});
    console.error(err);
    res.status(500).json({ error: "Could not save the borrowing" });
  } finally {
    client?.release();
  }
}

// POST /api/borrowings
router.post("/", (req, res) => saveBorrowing(req, res, null));

// PUT /api/borrowings/:id
router.put("/:id", (req, res) => {
  if (!isId(req.params.id)) return notFound(res);
  return saveBorrowing(req, res, Number(req.params.id));
});

// DELETE /api/borrowings/:id (items and return record are removed by ON DELETE CASCADE)
router.delete("/:id", async (req, res) => {
  if (!isId(req.params.id)) return notFound(res);
  try {
    const result = await pool.query("DELETE FROM borrowings WHERE id = $1", [req.params.id]);
    if (result.rowCount === 0) return notFound(res);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete the borrowing" });
  }
});

export default router;
