// Online: the Vercel API URL. Locally: falls back to your laptop's Express.
const API = (import.meta.env.VITE_API_URL || "http://localhost:3000") + "/api";

// Every request goes through here. Errors are thrown with a readable message.
async function request(path, options) {
  let response;
  try {
    response = await fetch(API + path, options);
  } catch {
    throw new Error("Cannot reach the server. Check your connection and try again.");
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Something went wrong");
    error.status = response.status;
    error.fields = data.fields;
    throw error;
  }
  return data;
}

const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const getBorrowings = (q, status) =>
  request("/borrowings?" + new URLSearchParams({ q, status }));
export const getBorrowing = (id) => request(`/borrowings/${encodeURIComponent(id)}`);
export const createBorrowing = (data) => request("/borrowings", json("POST", data));
export const updateBorrowing = (id, data) =>
  request(`/borrowings/${encodeURIComponent(id)}`, json("PUT", data));
export const deleteBorrowing = (id) =>
  request(`/borrowings/${encodeURIComponent(id)}`, { method: "DELETE" });

export const getBorrowers = () => request("/borrowers");
export const getStaff = () => request("/staff");
export const getEquipment = () => request("/equipment");
