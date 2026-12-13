import { useState } from "react";
import { Link } from "react-router-dom";
import { LOAN_DAYS, today, validate } from "../utils.js";

const emptyItem = () => ({ key: crypto.randomUUID(), equipment_id: "", quantity: 1 });

function startValues(initial) {
  if (!initial) {
    return {
      borrower_id: "", staff_id: "", borrow_date: today(), due_date: today(),
      status: "Borrowed", return_date: today(), equipment_condition: "Good",
      items: [emptyItem()],
    };
  }
  return {
    ...initial,
    return_date: initial.return_date || today(),
    equipment_condition: initial.equipment_condition || "Good",
    items: initial.items.map((i) => ({ ...i, key: crypto.randomUUID() })),
  };
}

// A label, its control and the error message next to it.
function Field({ label, error, children }) {
  return (
    <label>
      {label}
      {children}
      {error && <span className="error" role="alert">{error}</span>}
    </label>
  );
}

export default function BorrowingForm({ initial, lookups, submitLabel, onSubmit }) {
  const [form, setForm] = useState(() => startValues(initial));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const borrower = lookups.borrowers.find((b) => b.id === Number(form.borrower_id));
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const setItem = (key, name, value) =>
    setForm({ ...form, items: form.items.map((i) => (i.key === key ? { ...i, [name]: value } : i)) });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form, borrower);
    setErrors(found);
    setMessage("");
    if (Object.keys(found).length) return setMessage("Please fix the highlighted fields");

    setSaving(true);
    try {
      await onSubmit({
        ...form,
        items: form.items.map(({ equipment_id, quantity }) => ({ equipment_id, quantity })),
      });
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid-2">
        <Field label="Borrower" error={errors.borrower_id}>
          <select value={form.borrower_id} onChange={set("borrower_id")} autoFocus>
            <option value="">Choose a borrower</option>
            {lookups.borrowers.map((b) => (
              <option key={b.id} value={b.id}>{b.full_name} ({b.borrower_type}, {b.student_number})</option>
            ))}
          </select>
        </Field>
        <Field label="Recorded by (staff)" error={errors.staff_id}>
          <select value={form.staff_id} onChange={set("staff_id")}>
            <option value="">Choose a staff member</option>
            {lookups.staff.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
          </select>
        </Field>
        <Field label="Borrow date" error={errors.borrow_date}>
          <input type="date" value={form.borrow_date} max={today()} onChange={set("borrow_date")} />
        </Field>
        <Field label="Due date" error={errors.due_date}>
          <input type="date" value={form.due_date} min={form.borrow_date} onChange={set("due_date")} />
        </Field>
        <Field label="Status" error={errors.status}>
          <select value={form.status} onChange={set("status")}>
            <option>Borrowed</option>
            <option>Returned</option>
          </select>
        </Field>
        {form.status === "Returned" && (
          <>
            <Field label="Return date" error={errors.return_date}>
              <input type="date" value={form.return_date} max={today()} onChange={set("return_date")} />
            </Field>
            <Field label="Condition" error={errors.equipment_condition}>
              <select value={form.equipment_condition} onChange={set("equipment_condition")}>
                <option>Good</option>
                <option>Damaged</option>
                <option>Lost</option>
              </select>
            </Field>
          </>
        )}
      </div>
      {borrower && (
        <p className="hint">A {borrower.borrower_type} may borrow for up to {LOAN_DAYS[borrower.borrower_type]} days.</p>
      )}

      <fieldset>
        <legend>Equipment items</legend>
        {form.items.map((item, index) => (
          <div className="item-row" key={item.key}>
            <label>
              Equipment {index + 1}
              <select value={item.equipment_id} onChange={(e) => setItem(item.key, "equipment_id", e.target.value)}>
                <option value="">Choose equipment</option>
                {lookups.equipment.map((q) => (
                  <option key={q.id} value={q.id}>{q.name} ({q.available} available)</option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input type="number" min="1" value={item.quantity} onChange={(e) => setItem(item.key, "quantity", e.target.value)} />
            </label>
            <button type="button" className="btn small danger" aria-label={`Remove item ${index + 1}`}
              onClick={() => setForm({ ...form, items: form.items.filter((i) => i.key !== item.key) })}>
              Remove
            </button>
          </div>
        ))}
        {errors.items && <p className="error" role="alert">{errors.items}</p>}
        <button type="button" className="btn small" onClick={() => setForm({ ...form, items: [...form.items, emptyItem()] })}>
          + Add item
        </button>
      </fieldset>

      {message && <p className="notice bad" role="alert">{message}</p>}
      <div className="form-actions">
        <Link className="btn" to="/">Cancel</Link>
        <button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
      </div>
    </form>
  );
}
