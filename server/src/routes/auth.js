import { Router } from "express";
import { clearAuthCookie, setAuthCookie } from "../auth.js";
import { requireAuth } from "../middleware.js";
import { loginSchema, registerSchema } from "../schemas/auth.js";
import * as authService from "../services/authService.js";
import { isPgUniqueViolation } from "../utils/pgErrors.js";

const router = Router();

router.post("/auth/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  try {
    const { user, token } = await authService.register(parsed.data.email, parsed.data.password);
    setAuthCookie(res, token);
    res.status(201).json({ user });
  } catch (e) {
    if (isPgUniqueViolation(e)) {
      return res.status(409).json({ error: "Email already registered" });
    }
    throw e;
  }
});

router.post("/auth/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const result = await authService.login(parsed.data.email, parsed.data.password);
  if (!result) return res.status(401).json({ error: "Invalid credentials" });

  setAuthCookie(res, result.token);
  res.json({ user: result.user });
});

router.post("/auth/logout", async (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get("/auth/me", requireAuth(), async (req, res) => {
  res.json({ user: req.user });
});

export default router;
