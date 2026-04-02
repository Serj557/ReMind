import pg from "pg";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.on("error", (err) => {
  console.error("Unexpected PG pool error", err);
});

export async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

