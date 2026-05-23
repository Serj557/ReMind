import { query } from "../db.js";

export async function getUserQuizStatus(userId, quizId) {
  const { rows } = await query(
    `select
        coalesce(max(score), 0)::int as best_score,
        coalesce(max(max_score), 0)::int as max_score,
        bool_or(score = max_score) as perfect,
        count(*)::int as attempts_count
     from attempts
     where user_id = $1 and quiz_id = $2 and status = 'FINISHED'`,
    [userId, quizId]
  );
  return rows[0] ?? { best_score: 0, max_score: 0, perfect: false, attempts_count: 0 };
}

export async function listUserResults(userId) {
  const { rows } = await query(
    `select
        quiz_id,
        max(score)::int as best_score,
        max(max_score)::int as max_score,
        bool_or(score = max_score) as perfect
     from attempts
     where user_id = $1 and status = 'FINISHED'
     group by quiz_id`,
    [userId]
  );
  return rows;
}

export async function createFinished(userId, quizId, maxScore) {
  const { rows } = await query(
    `insert into attempts (user_id, quiz_id, status, score, max_score, started_at, finished_at)
     values ($1, $2, 'FINISHED', 0, $3, now(), now())
     returning id`,
    [userId, quizId, maxScore]
  );
  return rows[0].id;
}

export async function saveAnswer(attemptId, questionId, answerOptionId) {
  await query(
    `insert into attempt_answers (attempt_id, question_id, answer_option_id)
     values ($1, $2, $3)
     on conflict (attempt_id, question_id) do update
     set answer_option_id = excluded.answer_option_id`,
    [attemptId, questionId, answerOptionId]
  );
}

export async function updateScore(attemptId, score, maxScore) {
  await query(`update attempts set score = $1, max_score = $2 where id = $3`, [score, maxScore, attemptId]);
}
