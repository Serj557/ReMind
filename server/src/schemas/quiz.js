import { z } from "zod";

export const quizSubmitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        answerOptionId: z.string().uuid()
      })
    )
    .max(200)
});
