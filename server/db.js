import pg from "pg";
import "dotenv/config";

// Return DATE columns as plain "YYYY-MM-DD" strings, so time zones never shift them.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

const url = process.env.DATABASE_URL || "";
const isLocal = url.includes("localhost") || url.includes("127.0.0.1");

export const pool = new pg.Pool({
  connectionString: url,
  ssl: isLocal ? false : { rejectUnauthorized: false }, // Supabase requires encryption
  max: 3, // keep it small on serverless
});
