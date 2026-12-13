import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { deleteBorrowing, getBorrowing } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";
import { formatDate, itemsText } from "../utils.js";

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [borrowing, setBorrowing] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getBorrowing(id).then(setBorrowing).catch((err) => setError(err.message));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Delete this borrowing?")) return;
    try {
      await deleteBorrowing(id);
      navigate("/", { state: { success: "Borrowing deleted" } });
    } catch (err) {
      setError(err.message);
    }
  }

  if (!borrowing) {
    return (
      <section className="card">
        {error ? <p className="notice bad" role="alert">{error}</p> : <p className="empty" role="status">Loading…</p>}
        <Link to="/">Back to the list</Link>
      </section>
    );
  }

  const rows = [
    ["Record number", borrowing.id],
    ["Borrower", `${borrowing.borrower_name} (${borrowing.borrower_type})`],
    ["Recorded by", borrowing.staff_name],
    ["Items", itemsText(borrowing.items)],
    ["Borrow date", formatDate(borrowing.borrow_date)],
    ["Due date", formatDate(borrowing.due_date)],
    ["Status", <StatusBadge borrowing={borrowing} />],
    ["Return date", formatDate(borrowing.return_date)],
    ["Condition", borrowing.equipment_condition || "—"],
  ];

  return (
    <section className="card">
      <div className="card-head"><h2>Borrowing details</h2></div>
      {location.state?.success && <p className="notice ok" role="status">{location.state.success}</p>}
      {error && <p className="notice bad" role="alert">{error}</p>}
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="form-actions">
        <Link className="btn" to="/">Back</Link>
        <Link className="btn primary" to={`/borrowings/${id}/edit`}>Edit</Link>
        <button className="btn danger" onClick={handleDelete}>Delete</button>
      </div>
    </section>
  );
}
