import * as attemptsRepo from "../repositories/attemptsRepository.js";
import * as quizzesRepo from "../repositories/quizzesRepository.js";

/** Подсчёт баллов по карте правильных ответов (доменная логика, без HTTP и SQL). */
export function scoreQuizAnswers(answers, correctMap) {
  let score = 0;
  for (const a of answers) {
    const set = correctMap.get(a.questionId);
    if (set && set.has(a.answerOptionId)) score += 1;
  }
  return score;
}

export async function submitQuiz(userId, quizId, rawAnswers) {
  const published = await quizzesRepo.isPublished(quizId);
  if (!published) return { error: "not_found" };

  const questionIds = await quizzesRepo.listQuestionIds(quizId);
  const maxScore = questionIds.length;
  const answers = rawAnswers.filter((a) => questionIds.includes(a.questionId));

  const attemptId = await attemptsRepo.createFinished(userId, quizId, maxScore);
  const correctMap = await quizzesRepo.getCorrectOptionsMap(questionIds);
  const score = scoreQuizAnswers(answers, correctMap);

  for (const a of answers) {
    await attemptsRepo.saveAnswer(attemptId, a.questionId, a.answerOptionId);
  }
  await attemptsRepo.updateScore(attemptId, score, maxScore);

  return { score, maxScore };
}
