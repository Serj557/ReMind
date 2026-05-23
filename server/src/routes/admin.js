import { Router } from "express";
import { requireAuth, requireRole } from "../middleware.js";
import * as lessonsRepo from "../repositories/lessonsRepository.js";
import * as topicsRepo from "../repositories/topicsRepository.js";
import * as quizzesRepo from "../repositories/quizzesRepository.js";
import {
  createTopicSchema,
  saveQuizSchema,
  updateTopicFullSchema,
  updateTopicSchema
} from "../schemas/admin.js";
import * as adminQuizService from "../services/adminQuizService.js";
import * as adminTopicService from "../services/adminTopicService.js";
import { isPgUniqueViolation } from "../utils/pgErrors.js";

const router = Router();

router.post("/admin/topics", requireAuth(), requireRole("ADMIN"), async (req, res) => {
  const data = createTopicSchema.safeParse(req.body);
  if (!data.success) return res.status(400).json({ error: data.error.flatten() });

  try {
    const created = await adminTopicService.createTopicWithLessons(data.data);
    res.status(201).json(created);
  } catch (e) {
    if (isPgUniqueViolation(e)) {
      return res.status(409).json({ error: "Topic slug already exists" });
    }
    throw e;
  }
});

router.get("/admin/topics/by-slug/:slug", requireAuth(), requireRole("ADMIN"), async (req, res) => {
  const topic = await topicsRepo.findBySlug(req.params.slug);
  if (!topic) return res.status(404).json({ error: "Topic not found" });

  const lessons = await lessonsRepo.listByTopicId(topic.id);
  res.json({ topic, lessons });
});

router.put("/admin/topics/:id/full", requireAuth(), requireRole("ADMIN"), async (req, res) => {
  const data = updateTopicFullSchema.safeParse(req.body);
  if (!data.success) return res.status(400).json({ error: data.error.flatten() });

  try {
    const result = await adminTopicService.updateTopicFull(req.params.id, data.data);
    if (!result) return res.status(404).json({ error: "Topic not found" });
    res.json(result);
  } catch (e) {
    if (isPgUniqueViolation(e)) {
      return res.status(409).json({ error: "Topic slug already exists" });
    }
    throw e;
  }
});

router.get("/admin/topics", requireAuth(), requireRole("ADMIN"), async (_req, res) => {
  const topics = await topicsRepo.listAdmin();
  res.json({ topics });
});

router.put("/admin/topics/:id", requireAuth(), requireRole("ADMIN"), async (req, res) => {
  const data = updateTopicSchema.safeParse(req.body);
  if (!data.success) return res.status(400).json({ error: data.error.flatten() });
  if (Object.keys(data.data).length === 0) return res.status(400).json({ error: "Nothing to update" });

  try {
    const topic = await topicsRepo.updatePartial(req.params.id, data.data);
    if (!topic) return res.status(404).json({ error: "Topic not found" });
    res.json({ topic });
  } catch (e) {
    if (isPgUniqueViolation(e)) {
      return res.status(409).json({ error: "Topic slug already exists" });
    }
    throw e;
  }
});

router.delete("/admin/topics/:id", requireAuth(), requireRole("ADMIN"), async (req, res) => {
  const deleted = await topicsRepo.deleteById(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Topic not found" });
  res.json({ ok: true });
});

router.get("/admin/topics/:id/quiz", requireAuth(), requireRole("ADMIN"), async (req, res) => {
  if (!(await topicsRepo.existsById(req.params.id))) {
    return res.status(404).json({ error: "Topic not found" });
  }

  const quiz = await quizzesRepo.findAdminWithQuestions(req.params.id);
  res.json({ quiz });
});

router.put("/admin/topics/:id/quiz", requireAuth(), requireRole("ADMIN"), async (req, res) => {
  const data = saveQuizSchema.safeParse(req.body);
  if (!data.success) return res.status(400).json({ error: data.error.flatten() });

  for (const q of data.data.questions) {
    const correct = q.options.filter((o) => o.isCorrect).length;
    if (correct !== 1) {
      return res.status(400).json({ error: "Each question must have exactly 1 correct option" });
    }
  }

  if (!(await topicsRepo.existsById(req.params.id))) {
    return res.status(404).json({ error: "Topic not found" });
  }

  const saved = await adminQuizService.saveTopicQuiz(req.params.id, data.data);

  if (saved.locked) {
    return res.status(409).json({
      error: "Quiz has attempts. Title/description saved, but questions are locked."
    });
  }

  res.json({ ok: true });
});

export default router;
