import { query } from "../db.js";

function groupOptionsByQuestion(questions, options, includeCorrect = false) {
  const byQuestion = new Map();
  for (const q of questions) byQuestion.set(q.id, []);
  for (const o of options) {
    const item = includeCorrect
      ? { id: o.id, text: o.text, order: o.order, isCorrect: o.is_correct }
      : { id: o.id, text: o.text, order: o.order };
    byQuestion.get(o.question_id)?.push(item);
  }
  return byQuestion;
}

export async function findPublishedById(quizId) {
  const { rows } = await query(
    `select id, title, description
     from quizzes
     where id = $1 and is_published = true`,
    [quizId]
  );
  return rows[0] ?? null;
}

export async function findPublishedWithQuestions(quizId) {
  const quiz = await findPublishedById(quizId);
  if (!quiz) return null;

  const { rows: questions } = await query(
    `select id, prompt, "order"
     from questions
     where quiz_id = $1
     order by "order" asc, created_at asc`,
    [quizId]
  );

  const { rows: options } = await query(
    `select id, question_id, text, "order"
     from answer_options
     where question_id = any($1::uuid[])
     order by question_id asc, "order" asc`,
    [questions.map((q) => q.id)]
  );

  const byQuestion = groupOptionsByQuestion(questions, options);

  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    questions: questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      order: q.order,
      options: byQuestion.get(q.id) ?? []
    }))
  };
}

export async function isPublished(quizId) {
  const { rows } = await query(
    `select id
     from quizzes
     where id = $1 and is_published = true`,
    [quizId]
  );
  return Boolean(rows[0]);
}

export async function listQuestionIds(quizId) {
  const { rows } = await query(`select id from questions where quiz_id = $1`, [quizId]);
  return rows.map((r) => r.id);
}

export async function getCorrectOptionsMap(questionIds) {
  const { rows } = await query(
    `select question_id, id as option_id, is_correct
     from answer_options
     where question_id = any($1::uuid[])`,
    [questionIds]
  );
  const correctMap = new Map();
  for (const row of rows) {
    if (!row.is_correct) continue;
    const set = correctMap.get(row.question_id) ?? new Set();
    set.add(row.option_id);
    correctMap.set(row.question_id, set);
  }
  return correctMap;
}

export async function findAdminByTopicId(topicId) {
  const { rows } = await query(
    `select id, title, description, is_published as "isPublished"
     from quizzes
     where topic_id = $1
     order by created_at desc
     limit 1`,
    [topicId]
  );
  return rows[0] ?? null;
}

export async function findAdminWithQuestions(topicId) {
  const quiz = await findAdminByTopicId(topicId);
  if (!quiz) return null;

  const { rows: questions } = await query(
    `select id, prompt, "order"
     from questions
     where quiz_id = $1
     order by "order" asc, created_at asc`,
    [quiz.id]
  );

  const { rows: options } = await query(
    `select id, question_id, text, "order", is_correct
     from answer_options
     where question_id = any($1::uuid[])
     order by question_id asc, "order" asc`,
    [questions.map((q) => q.id)]
  );

  const byQuestion = groupOptionsByQuestion(questions, options, true);

  return {
    ...quiz,
    questions: questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      order: q.order,
      options: byQuestion.get(q.id) ?? []
    }))
  };
}

export async function findLatestIdByTopicId(q, topicId) {
  const { rows } = await q(
    `select id from quizzes where topic_id = $1 order by created_at desc limit 1`,
    [topicId]
  );
  return rows[0]?.id ?? null;
}

export async function insert(q, { topicId, title, description, isPublished }) {
  const { rows } = await q(
    `insert into quizzes (topic_id, title, description, is_published)
     values ($1, $2, $3, $4)
     returning id`,
    [topicId, title, description, isPublished]
  );
  return rows[0].id;
}

export async function updateMeta(q, { quizId, title, description, isPublished }) {
  await q(
    `update quizzes
     set title = $2, description = $3, is_published = $4, updated_at = now()
     where id = $1`,
    [quizId, title, description, isPublished]
  );
}

export async function deleteQuestions(q, quizId) {
  await q(`delete from questions where quiz_id = $1`, [quizId]);
}

export async function insertQuestion(q, { quizId, prompt, order }) {
  const { rows } = await q(
    `insert into questions (quiz_id, prompt, "order")
     values ($1, $2, $3)
     returning id`,
    [quizId, prompt, order]
  );
  return rows[0].id;
}

export async function insertOption(q, { questionId, text, isCorrect, order }) {
  await q(
    `insert into answer_options (question_id, text, is_correct, "order")
     values ($1, $2, $3, $4)`,
    [questionId, text, isCorrect, order]
  );
}

export async function countAttempts(q, quizId) {
  const { rows } = await q(`select count(*)::int as c from attempts where quiz_id = $1`, [quizId]);
  return rows[0]?.c ?? 0;
}
