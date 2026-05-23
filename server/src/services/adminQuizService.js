import { tx } from "../db.js";
import * as quizzesRepo from "../repositories/quizzesRepository.js";

export async function saveTopicQuiz(topicId, data) {
  return tx(async (q) => {
    let quizId = await quizzesRepo.findLatestIdByTopicId(q, topicId);

    const isPublished = typeof data.isPublished === "boolean" ? data.isPublished : true;
    const desc = data.description ?? null;

    if (!quizId) {
      quizId = await quizzesRepo.insert(q, {
        topicId,
        title: data.title,
        description: desc,
        isPublished
      });
    } else {
      await quizzesRepo.updateMeta(q, {
        quizId,
        title: data.title,
        description: desc,
        isPublished
      });
    }

    const hasAttempts = (await quizzesRepo.countAttempts(q, quizId)) > 0;
    if (hasAttempts) return { locked: true };

    await quizzesRepo.deleteQuestions(q, quizId);

    for (let qi = 0; qi < data.questions.length; qi += 1) {
      const qq = data.questions[qi];
      const questionId = await quizzesRepo.insertQuestion(q, {
        quizId,
        prompt: qq.prompt,
        order: qi + 1
      });

      for (let oi = 0; oi < qq.options.length; oi += 1) {
        const oo = qq.options[oi];
        await quizzesRepo.insertOption(q, {
          questionId,
          text: oo.text,
          isCorrect: oo.isCorrect,
          order: oi + 1
        });
      }
    }

    return { locked: false };
  });
}
