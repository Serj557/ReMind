import bcrypt from "bcryptjs";
import { signToken } from "../auth.js";
import * as usersRepo from "../repositories/usersRepository.js";

export async function register(email, password) {
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await usersRepo.createStudent(email, passwordHash);
  const token = signToken({ sub: user.id, role: user.role });
  return { user, token };
}

export async function login(email, password) {
  const user = await usersRepo.findByEmail(email);
  if (!user) return null;

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return null;

  const token = signToken({ sub: user.id, role: user.role });
  return {
    user: { id: user.id, email: user.email, role: user.role },
    token
  };
}
