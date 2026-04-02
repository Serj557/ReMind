import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { z } from "zod";
import { query } from "./db.js";
import bcrypt from "bcryptjs";
import { clearAuthCookie, setAuthCookie, signToken } from "./auth.js";
import { requireAuth, requireRole } from "./middleware.js";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);

app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.json());
app.use(cookieParser());

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: "draft-7",
    legacyHeaders: false
  })
);

app.get("/api/health", async (_req, res) => {
  const { rows } = await query("select now() as now");
  res.json({ ok: true, dbNow: rows[0]?.now ?? null });
});

app.post("/api/auth/register", async (req, res) => {
  const passwordHasUppercase = (s) => /[A-ZА-Я]/.test(s);
  const schema = z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(320)
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i, "Email must be like name@domain.tld"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(200)
      .refine(passwordHasUppercase, "Password must contain an uppercase letter")
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const email = parsed.data.email;
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  try {
    const { rows } = await query(
      `insert into users (email, password_hash, role)
       values ($1, $2, 'STUDENT')
       returning id, email, role`,
      [email, passwordHash]
    );
    const user = rows[0];
    const token = signToken({ sub: user.id, role: user.role });
    setAuthCookie(res, token);
    res.status(201).json({ user });
  } catch (e) {
    // unique violation
    if (e && typeof e === "object" && "code" in e && e.code === "23505") {
      return res.status(409).json({ error: "Email already registered" });
    }
    throw e;
  }
});

app.post("/api/auth/login", async (req, res) => {
  const schema = z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(320)
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i, "Email must be like name@domain.tld"),
    password: z.string().min(1).max(200)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const email = parsed.data.email;
  const { rows } = await query(
    `select id, email, role, password_hash
     from users
     where email = $1`,
    [email]
  );
  const user = rows[0];
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(parsed.data.password, user.password_hash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = signToken({ sub: user.id, role: user.role });
  setAuthCookie(res, token);
  res.json({ user: { id: user.id, email: user.email, role: user.role } });
});

app.post("/api/auth/logout", async (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth(), async (req, res) => {
  res.json({ user: req.user });
});

app.get("/api/topics", async (_req, res) => {
  const { rows } = await query(
    `select
        t.id,
        t.slug,
        t.title,
        t."order",
        row_number() over (order by t."order" asc, t.title asc) as topic_number,
        q.id as quiz_id,
        q.title as quiz_title
     from topics t
     left join lateral (
       select id, title
       from quizzes
       where topic_id = t.id and is_published = true
       order by created_at desc
       limit 1
     ) q on true
     order by t."order" asc, t.title asc`
  );
  res.json({ topics: rows });
});

app.get("/api/topics/:slug", async (req, res) => {
  const slug = req.params.slug;

  const topicRes = await query(
    `with numbered as (
       select
         id,
         slug,
         title,
         "order",
         row_number() over (order by "order" asc, title asc) as topic_number
       from topics
     )
     select id, slug, title, "order", topic_number
     from numbered
     where slug = $1`,
    [slug]
  );
  const topic = topicRes.rows[0];
  if (!topic) return res.status(404).json({ error: "Topic not found" });

  const lessonsRes = await query(
    `select id, slug, title, "order"
     from lessons
     where topic_id = $1 and is_public = true
     order by "order" asc, title asc`,
    [topic.id]
  );

  const quizzesRes = await query(
    `select id, title, description
     from quizzes
     where topic_id = $1 and is_published = true
     order by created_at desc`,
    [topic.id]
  );

  res.json({ topic: { ...topic, lessons: lessonsRes.rows, quizzes: quizzesRes.rows } });
});

app.get("/api/lessons/:topicSlug/:lessonSlug", async (req, res) => {
  const { topicSlug, lessonSlug } = req.params;
  const { rows } = await query(
    `select l.id, l.slug, l.title, l.content_md as "contentMd", l."order"
     from lessons l
     join topics t on t.id = l.topic_id
     where t.slug = $1 and l.slug = $2 and l.is_public = true`,
    [topicSlug, lessonSlug]
  );
  const lesson = rows[0];

  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  res.json({ lesson });
});

app.get("/api/quizzes/:quizId", async (req, res) => {
  const quizId = req.params.quizId;
  const quizRes = await query(
    `select id, title, description
     from quizzes
     where id = $1 and is_published = true`,
    [quizId]
  );
  const quiz = quizRes.rows[0];
  if (!quiz) return res.status(404).json({ error: "Quiz not found" });

  const qRes = await query(
    `select id, prompt, "order"
     from questions
     where quiz_id = $1
     order by "order" asc, created_at asc`,
    [quizId]
  );
  const questions = qRes.rows;

  const optRes = await query(
    `select id, question_id, text, "order"
     from answer_options
     where question_id = any($1::uuid[])
     order by question_id asc, "order" asc`,
    [questions.map((q) => q.id)]
  );

  const byQuestion = new Map();
  for (const q of questions) byQuestion.set(q.id, []);
  for (const o of optRes.rows) byQuestion.get(o.question_id)?.push({ id: o.id, text: o.text, order: o.order });

  res.json({
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    questions: questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      order: q.order,
      options: byQuestion.get(q.id) ?? []
    }))
  });
});

app.get("/api/quizzes/:quizId/my-status", requireAuth(), async (req, res) => {
  const quizId = req.params.quizId;
  const quizRes = await query(
    `select id
     from quizzes
     where id = $1 and is_published = true`,
    [quizId]
  );
  if (!quizRes.rows[0]) return res.status(404).json({ error: "Quiz not found" });

  const { rows } = await query(
    `select
        coalesce(max(score), 0)::int as best_score,
        coalesce(max(max_score), 0)::int as max_score,
        bool_or(score = max_score) as perfect,
        count(*)::int as attempts_count
     from attempts
     where user_id = $1 and quiz_id = $2 and status = 'FINISHED'`,
    [req.user.id, quizId]
  );
  const r = rows[0] ?? { best_score: 0, max_score: 0, perfect: false, attempts_count: 0 };
  res.json({
    bestScore: r.best_score,
    maxScore: r.max_score,
    perfect: Boolean(r.perfect),
    attemptsCount: r.attempts_count
  });
});

app.get("/api/me/quiz-results", requireAuth(), async (req, res) => {
  const { rows } = await query(
    `select
        quiz_id,
        max(score)::int as best_score,
        max(max_score)::int as max_score,
        bool_or(score = max_score) as perfect
     from attempts
     where user_id = $1 and status = 'FINISHED'
     group by quiz_id`,
    [req.user.id]
  );
  res.json({
    results: rows.map((r) => ({
      quizId: r.quiz_id,
      bestScore: r.best_score,
      maxScore: r.max_score,
      perfect: Boolean(r.perfect)
    }))
  });
});

app.post("/api/quizzes/:quizId/submit", requireAuth(), async (req, res) => {
  const quizId = req.params.quizId;
  const schema = z.object({
    answers: z
      .array(
        z.object({
          questionId: z.string().uuid(),
          answerOptionId: z.string().uuid()
        })
      )
      .max(200)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const quizRes = await query(
    `select id
     from quizzes
     where id = $1 and is_published = true`,
    [quizId]
  );
  if (!quizRes.rows[0]) return res.status(404).json({ error: "Quiz not found" });

  const qRes = await query(`select id from questions where quiz_id = $1`, [quizId]);
  const questionIds = qRes.rows.map((r) => r.id);
  const maxScore = questionIds.length;

  // create attempt
  const attemptRes = await query(
    `insert into attempts (user_id, quiz_id, status, score, max_score, started_at, finished_at)
     values ($1, $2, 'FINISHED', 0, $3, now(), now())
     returning id`,
    [req.user.id, quizId, maxScore]
  );
  const attemptId = attemptRes.rows[0].id;

  // validate + score
  const answers = parsed.data.answers.filter((a) => questionIds.includes(a.questionId));

  const correctRes = await query(
    `select question_id, id as option_id, is_correct
     from answer_options
     where question_id = any($1::uuid[])`,
    [questionIds]
  );
  const correctMap = new Map(); // questionId -> Set(correctOptionId)
  for (const row of correctRes.rows) {
    if (!row.is_correct) continue;
    const set = correctMap.get(row.question_id) ?? new Set();
    set.add(row.option_id);
    correctMap.set(row.question_id, set);
  }

  let score = 0;
  for (const a of answers) {
    const set = correctMap.get(a.questionId);
    if (set && set.has(a.answerOptionId)) score += 1;
  }

  // store attempt answers (best-effort)
  for (const a of answers) {
    await query(
      `insert into attempt_answers (attempt_id, question_id, answer_option_id)
       values ($1, $2, $3)
       on conflict (attempt_id, question_id) do update
       set answer_option_id = excluded.answer_option_id`,
      [attemptId, a.questionId, a.answerOptionId]
    );
  }

  await query(`update attempts set score = $1, max_score = $2 where id = $3`, [
    score,
    maxScore,
    attemptId
  ]);

  res.json({ score, maxScore });
});

app.post("/api/admin/topics", requireAuth(), requireRole("ADMIN"), async (req, res) => {
  const schema = z.object({
    slug: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/),
    title: z.string().min(2).max(200),
    order: z.number().int().min(0).optional()
  });
  const data = schema.safeParse(req.body);
  if (!data.success) return res.status(400).json({ error: data.error.flatten() });

  const order = data.data.order ?? 0;
  try {
    const { rows } = await query(
      `insert into topics (slug, title, "order")
       values ($1, $2, $3)
       returning id, slug, title, "order"`,
      [data.data.slug, data.data.title, order]
    );
    res.status(201).json({ topic: rows[0] });
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === "23505") {
      return res.status(409).json({ error: "Topic slug already exists" });
    }
    throw e;
  }
});

const port = Number(process.env.PORT ?? 5174);
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});

