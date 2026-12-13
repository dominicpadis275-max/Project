import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge.jsx";
import { formatDate, itemsText } from "../utils.js";

// data-label is shown as the field name when the table becomes cards on a phone.
export default function BorrowingRow({ borrowing, onDelete }) {
  const name = borrowing.borrower_name;
  return (
    <tr>
      <td data-label="Borrower">{name}</td>
      <td data-label="Items">{itemsText(borrowing.items)}</td>
      <td data-label="Borrowed">{formatDate(borrowing.borrow_date)}</td>
      <td data-label="Due">{formatDate(borrowing.due_date)}</td>
      <td data-label="Recorded by">{borrowing.staff_name}</td>
      <td data-label="Status"><StatusBadge borrowing={borrowing} /></td>
      <td className="actions">
        <Link className="btn small" to={`/borrowings/${borrowing.id}`} aria-label={`View borrowing of ${name}`}>View</Link>{" "}
        <Link className="btn small" to={`/borrowings/${borrowing.id}/edit`} aria-label={`Edit borrowing of ${name}`}>Edit</Link>{" "}
        <button className="btn small danger" onClick={() => onDelete(borrowing)} aria-label={`Delete borrowing of ${name}`}>Delete</button>
      </td>
    </tr>
  );
}
