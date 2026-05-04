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

export async function tx(fn) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const res = await fn((text, params) => client.query(text, params));
    await client.query("commit");
    return res;
  } catch (e) {
    try {
      await client.query("rollback");
    } catch {
      // ignore rollback errors
    }
    throw e;
  } finally {
    client.release();
  }
}

