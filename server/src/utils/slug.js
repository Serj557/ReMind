export function slugify(s) {
  const base = String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
  return base.slice(0, 64);
}

export async function ensureUniqueTopicSlug(q, desired) {
  const base = slugify(desired) || `topic-${Date.now()}`;
  let slug = base;
  for (let i = 2; i < 200; i += 1) {
    const { rows } = await q(`select 1 from topics where slug = $1`, [slug]);
    if (!rows[0]) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Math.floor(Math.random() * 10000)}`;
}

export async function ensureUniqueLessonSlug(q, topicId, desired) {
  const base = slugify(desired) || `lesson-${Date.now()}`;
  let slug = base;
  for (let i = 2; i < 200; i += 1) {
    const { rows } = await q(`select 1 from lessons where topic_id = $1 and slug = $2`, [topicId, slug]);
    if (!rows[0]) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Math.floor(Math.random() * 10000)}`;
}
