export const STATUSES = ["Borrowed", "Returned"];
export const CONDITIONS = ["Good", "Damaged", "Lost"];
export const LOAN_DAYS = { student: 3, teacher: 7 };

// A positive whole number that fits in a PostgreSQL INT.
export function isId(value) {
  return /^[1-9]\d*$/.test(String(value)) && Number(value) <= 2147483647;
}

export function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// Today's date in the Philippines (the server itself runs in UTC).
export function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
}

export function daysBetween(from, to) {
  return (new Date(to) - new Date(from)) / 86400000;
}

// Checks that need no database. Returns { fieldName: message }.
export function validateBorrowing(body) {
  const fields = {};
  const { borrower_id, staff_id, borrow_date, due_date, status, items } = body;

  if (!isId(borrower_id)) fields.borrower_id = "Borrower is required";
  if (!isId(staff_id)) fields.staff_id = "Staff is required";

  if (!isDate(borrow_date)) fields.borrow_date = "Enter a valid borrow date";
  else if (borrow_date > today()) fields.borrow_date = "Borrow date cannot be in the future";

  if (!isDate(due_date)) fields.due_date = "Enter a valid due date";
  else if (isDate(borrow_date) && due_date < borrow_date)
    fields.due_date = "Due date cannot be before the borrow date";

  if (!STATUSES.includes(status)) fields.status = "Choose a valid status";

  if (status === "Returned") {
    const { return_date, equipment_condition } = body;
    if (!isDate(return_date)) fields.return_date = "Enter a valid return date";
    else if (return_date > today()) fields.return_date = "Return date cannot be in the future";
    else if (isDate(borrow_date) && return_date < borrow_date)
      fields.return_date = "Return date cannot be before the borrow date";
    if (!CONDITIONS.includes(equipment_condition))
      fields.equipment_condition = "Choose the returned condition";
  }

  if (!Array.isArray(items) || items.length === 0) {
    fields.items = "Add at least one equipment item";
  } else if (items.some((i) => !i || !isId(i.equipment_id))) {
    fields.items = "Choose an equipment item for every row";
  } else if (items.some((i) => !isId(i.quantity))) {
    fields.items = "Quantity must be a whole number, 1 or more";
  } else if (new Set(items.map((i) => Number(i.equipment_id))).size !== items.length) {
    fields.items = "Each equipment item can be listed only once";
  }

  return fields;
}
