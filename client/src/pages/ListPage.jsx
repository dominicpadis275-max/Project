import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { deleteBorrowing, getBorrowings } from "../api.js";
import BorrowingTable from "../components/BorrowingTable.jsx";
import SearchBar from "../components/SearchBar.jsx";
import { itemsText } from "../utils.js";

export default function ListPage() {
  const location = useLocation();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.success || "");
  const [reload, setReload] = useState(0);

  // Load again when the search, filter or reload counter changes.
  useEffect(() => {
    let ignore = false; // drops the answer of an outdated request
    const timer = setTimeout(async () => {
      try {
        const data = await getBorrowings(q, status);
        if (ignore) return;
        setBorrowings(data);
        setError("");
      } catch (err) {
        if (!ignore) setError(err.message);
      }
      if (!ignore) setLoading(false);
    }, 300); // wait until the user pauses typing
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [q, status, reload]);

  async function handleDelete(b) {
    if (!window.confirm(`Delete the borrowing of ${b.borrower_name} (${itemsText(b.items)})?`)) return;
    try {
      await deleteBorrowing(b.id);
      setBorrowings((list) => list.filter((x) => x.id !== b.id));
      setSuccess("Borrowing deleted");
      setError("");
    } catch (err) {
      setSuccess("");
      setError(err.message);
    }
  }

  return (
    <section className="card">
      <div className="card-head">
        <h2>Borrowings</h2>
        <Link className="btn primary" to="/borrowings/new">+ Add borrowing</Link>
      </div>
      <SearchBar q={q} status={status} onSearch={setQ} onStatus={setStatus} />

      {success && <p className="notice ok" role="status">{success}</p>}
      {error && (
        <p className="notice bad" role="alert">
          {error} <button className="btn small" onClick={() => setReload((n) => n + 1)}>Retry</button>
        </p>
      )}
      {loading ? (
        <p className="empty" role="status">Loading…</p>
      ) : borrowings.length === 0 ? (
        !error && <p className="empty">{q || status ? "No results. Try another search or filter." : "No borrowings yet."}</p>
      ) : (
        <BorrowingTable borrowings={borrowings} onDelete={handleDelete} />
      )}
    </section>
  );
}
