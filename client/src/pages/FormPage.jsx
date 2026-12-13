import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createBorrowing, getBorrowers, getBorrowing, getEquipment, getStaff, updateBorrowing,
} from "../api.js";
import BorrowingForm from "../components/BorrowingForm.jsx";

// Used for both Add (no id) and Edit (with id).
export default function FormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setData(null);
    setError("");
    Promise.all([getBorrowers(), getStaff(), getEquipment(), id ? getBorrowing(id) : null])
      .then(([borrowers, staff, equipment, initial]) =>
        setData({ lookups: { borrowers, staff, equipment }, initial })
      )
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleSubmit(values) {
    if (id) {
      await updateBorrowing(id, values);
      navigate("/", { state: { success: "Changes saved" } });
    } else {
      await createBorrowing(values);
      navigate("/", { state: { success: "Borrowing added" } });
    }
  }

  return (
    <section className="card">
      <div className="card-head"><h2>{id ? "Edit borrowing" : "Add borrowing"}</h2></div>
      {error ? (
        <>
          <p className="notice bad" role="alert">{error}</p>
          <Link to="/">Back to the list</Link>
        </>
      ) : !data ? (
        <p className="empty" role="status">Loading…</p>
      ) : (
        <BorrowingForm
          initial={data.initial}
          lookups={data.lookups}
          submitLabel={id ? "Save changes" : "Add borrowing"}
          onSubmit={handleSubmit}
        />
      )}
    </section>
  );
}
