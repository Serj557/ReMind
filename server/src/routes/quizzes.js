import { Router } from "express";
import { requireAuth } from "../middleware.js";
import * as attemptsRepo from "../repositories/attemptsRepository.js";
import * as quizzesRepo from "../repositories/quizzesRepository.js";
import { quizSubmitSchema } from "../schemas/quiz.js";
import * as quizSubmitService from "../services/quizSubmitService.js";

const router = Router();

router.get("/quizzes/:quizId", async (req, res) => {
  const quiz = await quizzesRepo.findPublishedWithQuestions(req.params.quizId);
  if (!quiz) return res.status(404).json({ error: "Quiz not found" });
  res.json(quiz);
});

router.get("/quizzes/:quizId/my-status", requireAuth(), async (req, res) => {
  const quizId = req.params.quizId;
  if (!(await quizzesRepo.isPublished(quizId))) {
    return res.status(404).json({ error: "Quiz not found" });
  }

  const r = await attemptsRepo.getUserQuizStatus(req.user.id, quizId);
  res.json({
    bestScore: r.best_score,
    maxScore: r.max_score,
    perfect: Boolean(r.perfect),
    attemptsCount: r.attempts_count
  });
});

router.get("/me/quiz-results", requireAuth(), async (req, res) => {
  const rows = await attemptsRepo.listUserResults(req.user.id);
  res.json({
    results: rows.map((r) => ({
      quizId: r.quiz_id,
      bestScore: r.best_score,
      maxScore: r.max_score,
      perfect: Boolean(r.perfect)
    }))
  });
});

router.post("/quizzes/:quizId/submit", requireAuth(), async (req, res) => {
  const parsed = quizSubmitSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const result = await quizSubmitService.submitQuiz(
    req.user.id,
    req.params.quizId,
    parsed.data.answers
  );

  if (result.error === "not_found") {
    return res.status(404).json({ error: "Quiz not found" });
  }

  res.json({ score: result.score, maxScore: result.maxScore });
});

export default router;
