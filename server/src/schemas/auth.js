import { z } from "zod";

const passwordHasUppercase = (s) => /[A-ZА-Я]/.test(s);

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(320)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i, "Email must be like name@domain.tld");

export const registerSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(200)
    .refine(passwordHasUppercase, "Password must contain an uppercase letter")
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(200)
});
