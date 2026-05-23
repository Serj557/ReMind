import { query } from "../db.js";

export async function listPublicByTopicId(topicId) {
  const { rows } = await query(
    `select id, slug, title, "order"
     from lessons
     where topic_id = $1 and is_public = true
     order by "order" asc, title asc`,
    [topicId]
  );
  return rows;
}

export async function listByTopicId(topicId) {
  const { rows } = await query(
    `select id, slug, title, content_md as "contentMd", "order", is_public as "isPublic"
     from lessons
     where topic_id = $1
     order by "order" asc, title asc`,
    [topicId]
  );
  return rows;
}

export async function findPublicBySlugs(topicSlug, lessonSlug) {
  const { rows } = await query(
    `select l.id, l.slug, l.title, l.content_md as "contentMd", l."order"
     from lessons l
     join topics t on t.id = l.topic_id
     where t.slug = $1 and l.slug = $2 and l.is_public = true`,
    [topicSlug, lessonSlug]
  );
  return rows[0] ?? null;
}

export async function insert(q, { topicId, slug, title, contentMd, order, isPublic }) {
  const { rows } = await q(
    `insert into lessons (topic_id, slug, title, content_md, "order", is_public)
     values ($1, $2, $3, $4, $5, $6)
     returning id, slug, title, "order", is_public`,
    [topicId, slug, title, contentMd, order, isPublic]
  );
  return rows[0];
}

export async function insertAdmin(q, { topicId, slug, title, contentMd, order, isPublic }) {
  const { rows } = await q(
    `insert into lessons (topic_id, slug, title, content_md, "order", is_public)
     values ($1, $2, $3, $4, $5, $6)
     returning id, slug, title, content_md as "contentMd", "order", is_public as "isPublic"`,
    [topicId, slug, title, contentMd, order, isPublic]
  );
  return rows[0];
}

export async function update(q, { id, topicId, slug, title, contentMd, order, isPublic }) {
  const { rows } = await q(
    `update lessons
     set
       slug = coalesce($3, slug),
       title = $4,
       content_md = $5,
       "order" = $6,
       is_public = $7,
       updated_at = now()
     where id = $1 and topic_id = $2
     returning id, slug, title, content_md as "contentMd", "order", is_public as "isPublic"`,
    [id, topicId, slug ?? null, title, contentMd, order, isPublic]
  );
  return rows[0] ?? null;
}
