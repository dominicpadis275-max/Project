import { statusOf } from "../utils.js";

export default function StatusBadge({ borrowing }) {
  const status = statusOf(borrowing);
  return <span className={`badge ${status}`}>{status}</span>;
}
