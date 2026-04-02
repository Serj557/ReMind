import { verifyToken } from "./auth.js";
import { query } from "./db.js";

export function requireAuth() {
  return async (req, res, next) => {
    try {
      const raw =
        req.cookies?.session ??
        (req.header("authorization")?.startsWith("Bearer ")
          ? req.header("authorization")?.slice("Bearer ".length)
          : null);

      if (!raw) return res.status(401).json({ error: "Unauthorized" });

      const decoded = verifyToken(raw);
      const userId = decoded?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { rows } = await query(
        `select id, email, role
         from users
         where id = $1`,
        [userId]
      );
      const user = rows[0];
      if (!user) return res.status(401).json({ error: "Unauthorized" });

      req.user = user;
      next();
    } catch {
      return res.status(401).json({ error: "Unauthorized" });
    }
  };
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    if (req.user.role !== role) return res.status(403).json({ error: "Forbidden" });
    next();
  };
}

