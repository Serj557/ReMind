import { query } from "../db.js";

export async function findById(id) {
  const { rows } = await query(
    `select id, email, role
     from users
     where id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function findByEmail(email) {
  const { rows } = await query(
    `select id, email, role, password_hash
     from users
     where email = $1`,
    [email]
  );
  return rows[0] ?? null;
}

export async function createStudent(email, passwordHash) {
  const { rows } = await query(
    `insert into users (email, password_hash, role)
     values ($1, $2, 'STUDENT')
     returning id, email, role`,
    [email, passwordHash]
  );
  return rows[0];
}
