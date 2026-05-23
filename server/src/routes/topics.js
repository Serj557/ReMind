import { Router } from "express";
import * as lessonsRepo from "../repositories/lessonsRepository.js";
import * as topicsRepo from "../repositories/topicsRepository.js";

const router = Router();

router.get("/topics", async (_req, res) => {
  const topics = await topicsRepo.listPublic();
  res.json({ topics });
});

router.get("/topics/:slug", async (req, res) => {
  const topic = await topicsRepo.findPublicBySlug(req.params.slug);
  if (!topic) return res.status(404).json({ error: "Topic not found" });

  const lessons = await lessonsRepo.listPublicByTopicId(topic.id);
  const quizzes = await topicsRepo.listPublishedQuizzes(topic.id);

  res.json({ topic: { ...topic, lessons, quizzes } });
});

export default router;
