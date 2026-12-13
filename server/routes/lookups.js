import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// Runs a read-only query and sends the rows.
async function sendList(res, sql) {
  try {
    const { rows } = await pool.query(sql);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load the list" });
  }
}

router.get("/borrowers", (req, res) =>
  sendList(res, "SELECT id, full_name, borrower_type, student_number FROM borrowers ORDER BY full_name")
);

router.get("/staff", (req, res) =>
  sendList(res, "SELECT id, full_name FROM staff ORDER BY full_name")
);

// available = total - units still out - units returned damaged or lost
router.get("/equipment", (req, res) =>
  sendList(
    res,
    `SELECT e.id, e.name, c.name AS category_name,
            e.quantity - COALESCE(SUM(d.quantity) FILTER (
              WHERE b.status = 'Borrowed' OR r.equipment_condition IN ('Damaged', 'Lost')
            ), 0)::int AS available
     FROM equipment e
     JOIN categories c ON c.id = e.category_id
     LEFT JOIN borrowing_details d ON d.equipment_id = e.id
     LEFT JOIN borrowings b ON b.id = d.borrowing_id
     LEFT JOIN return_records r ON r.borrowing_id = b.id
     GROUP BY e.id, c.name
     ORDER BY e.name`
  )
);

export default router;
