import { z } from "zod";

export const lessonInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().min(2).max(200),
  contentMd: z.string().min(1),
  order: z.number().int().min(0).optional(),
  isPublic: z.boolean().optional()
});

export const createTopicSchema = z.object({
  slug: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().min(2).max(200),
  order: z.number().int().min(0).optional(),
  lessons: z.array(lessonInputSchema).optional()
});

export const updateTopicFullSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  slug: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/).optional(),
  order: z.number().int().min(0).optional(),
  lessons: z.array(lessonInputSchema).optional()
});

export const updateTopicSchema = z.object({
  slug: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().min(2).max(200).optional(),
  order: z.number().int().min(0).optional()
});

export const saveQuizSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(600).optional().nullable(),
  isPublished: z.boolean().optional(),
  questions: z
    .array(
      z.object({
        prompt: z.string().min(1).max(2000),
        options: z
          .array(
            z.object({
              text: z.string().min(1).max(500),
              isCorrect: z.boolean()
            })
          )
          .min(2)
          .max(12)
      })
    )
    .min(1)
    .max(50)
});
