import { Router } from "express";
import { query } from "../db.js";

const router = Router();

router.get("/health", async (_req, res) => {
  const { rows } = await query("select now() as now");
  res.json({ ok: true, dbNow: rows[0]?.now ?? null });
});

export default router;
