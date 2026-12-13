import { Link, Route, Routes } from "react-router-dom";
import ListPage from "./pages/ListPage.jsx";
import DetailPage from "./pages/DetailPage.jsx";
import FormPage from "./pages/FormPage.jsx";

export default function App() {
  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="logo" aria-hidden="true">▦</span>
          <div>
            <h1>Equipment Borrowing</h1>
            <p>School equipment lending system</p>
          </div>
        </Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<ListPage />} />
          <Route path="/borrowings/new" element={<FormPage />} />
          <Route path="/borrowings/:id" element={<DetailPage />} />
          <Route path="/borrowings/:id/edit" element={<FormPage />} />
          <Route path="*" element={<p className="card">Page not found. <Link to="/">Back to the list</Link></p>} />
        </Routes>
      </main>
    </>
  );
}
