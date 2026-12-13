export const LOAN_DAYS = { student: 3, teacher: 7 };

// Today as YYYY-MM-DD in the Philippines, the same rule the server uses.
export const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());

export const statusOf = (b) =>
  b.status === "Borrowed" && b.due_date < today() ? "Overdue" : b.status;

export const formatDate = (value) =>
  value
    ? new Date(value + "T00:00:00").toLocaleDateString("en-PH", { dateStyle: "medium" })
    : "—";

export const itemsText = (items) => items.map((i) => `${i.name} ×${i.quantity}`).join(", ");

// Same rules as server/validate.js. The server checks again.
export function validate(form, borrower) {
  const errors = {};
  if (!form.borrower_id) errors.borrower_id = "Borrower is required";
  if (!form.staff_id) errors.staff_id = "Staff is required";

  if (!form.borrow_date) errors.borrow_date = "Enter a valid borrow date";
  else if (form.borrow_date > today()) errors.borrow_date = "Borrow date cannot be in the future";

  if (!form.due_date) errors.due_date = "Enter a valid due date";
  else if (form.due_date < form.borrow_date)
    errors.due_date = "Due date cannot be before the borrow date";
  else if (borrower) {
    const days = (new Date(form.due_date) - new Date(form.borrow_date)) / 86400000;
    const max = LOAN_DAYS[borrower.borrower_type];
    if (days > max) errors.due_date = `A ${borrower.borrower_type} can borrow for at most ${max} days`;
  }

  if (form.status === "Returned") {
    if (!form.return_date) errors.return_date = "Enter a valid return date";
    else if (form.return_date > today()) errors.return_date = "Return date cannot be in the future";
    else if (form.return_date < form.borrow_date)
      errors.return_date = "Return date cannot be before the borrow date";
  }

  const ids = form.items.map((i) => i.equipment_id);
  if (form.items.length === 0) errors.items = "Add at least one equipment item";
  else if (ids.some((id) => !id)) errors.items = "Choose an equipment item for every row";
  else if (form.items.some((i) => !/^[1-9]\d*$/.test(String(i.quantity))))
    errors.items = "Quantity must be a whole number, 1 or more";
  else if (new Set(ids.map(Number)).size !== ids.length)
    errors.items = "Each equipment item can be listed only once";

  return errors;
}
