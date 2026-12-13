export default function SearchBar({ q, status, onSearch, onStatus }) {
  return (
    <div className="filters">
      <label>
        Search borrower or item
        <input type="search" value={q} onChange={(e) => onSearch(e.target.value)} />
      </label>
      <label>
        Status
        <select value={status} onChange={(e) => onStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option>Borrowed</option>
          <option>Overdue</option>
          <option>Returned</option>
        </select>
      </label>
    </div>
  );
}
