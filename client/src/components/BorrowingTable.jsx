import BorrowingRow from "./BorrowingRow.jsx";

export default function BorrowingTable({ borrowings, onDelete }) {
  return (
    <table className="list">
      <thead>
        <tr>
          <th>Borrower</th><th>Items</th><th>Borrowed</th><th>Due</th>
          <th>Recorded by</th><th>Status</th><th><span className="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        {borrowings.map((b) => (
          <BorrowingRow key={b.id} borrowing={b} onDelete={onDelete} />
        ))}
      </tbody>
    </table>
  );
}
