import { query } from "../db.js";

export async function listPublic() {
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
  return rows;
}

export async function findPublicBySlug(slug) {
  const { rows } = await query(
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
  return rows[0] ?? null;
}

export async function listAdmin() {
  const { rows } = await query(
    `select id, slug, title, "order", created_at, updated_at
     from topics
     order by "order" asc, title asc`
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await query(
    `select id, slug, title, "order"
     from topics
     where id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function findBySlug(slug) {
  const { rows } = await query(
    `select id, slug, title, "order"
     from topics
     where slug = $1`,
    [slug]
  );
  return rows[0] ?? null;
}

export async function deleteById(id) {
  const { rows } = await query(`delete from topics where id = $1 returning id`, [id]);
  return rows[0] ?? null;
}

export async function updatePartial(id, { slug, title, order }) {
  const { rows } = await query(
    `update topics
     set
       slug = coalesce($2, slug),
       title = coalesce($3, title),
       "order" = coalesce($4, "order"),
       updated_at = now()
     where id = $1
     returning id, slug, title, "order"`,
    [id, slug ?? null, title ?? null, typeof order === "number" ? order : null]
  );
  return rows[0] ?? null;
}

export async function getMaxOrder(q) {
  const { rows } = await q(`select coalesce(max("order"), 0)::int as max_order from topics`, []);
  return rows[0]?.max_order ?? 0;
}

export async function insert(q, { slug, title, order }) {
  const { rows } = await q(
    `insert into topics (slug, title, "order")
     values ($1, $2, $3)
     returning id, slug, title, "order"`,
    [slug, title, order]
  );
  return rows[0];
}

export async function updateFull(q, id, { slug, title, order }) {
  const { rows } = await q(
    `update topics
     set slug = $2, title = $3, "order" = $4, updated_at = now()
     where id = $1
     returning id, slug, title, "order"`,
    [id, slug, title, order]
  );
  return rows[0];
}

export async function listPublishedQuizzes(topicId) {
  const { rows } = await query(
    `select id, title, description
     from quizzes
     where topic_id = $1 and is_published = true
     order by created_at desc`,
    [topicId]
  );
  return rows;
}

export async function existsById(id) {
  const { rows } = await query(`select id from topics where id = $1`, [id]);
  return Boolean(rows[0]);
}
