import { Router } from "express";
import * as lessonsRepo from "../repositories/lessonsRepository.js";

const router = Router();

router.get("/lessons/:topicSlug/:lessonSlug", async (req, res) => {
  const { topicSlug, lessonSlug } = req.params;
  const lesson = await lessonsRepo.findPublicBySlugs(topicSlug, lessonSlug);
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  res.json({ lesson });
});

export default router;
