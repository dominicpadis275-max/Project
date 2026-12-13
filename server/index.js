import express from "express";
import cors from "cors";
import "dotenv/config";
import borrowings from "./routes/borrowings.js";
import lookups from "./routes/lookups.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.use("/api/borrowings", borrowings);
app.use("/api", lookups);

// Unreadable JSON and other unexpected errors: short message out, details in the log.
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status === 400 ? 400 : 500;
  res.status(status).json({ error: status === 400 ? "Invalid request" : "Something went wrong" });
});

// Run a normal server on your laptop; on Vercel, export the app instead.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
}

export default app;
