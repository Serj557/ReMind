import { tx } from "../db.js";
import * as lessonsRepo from "../repositories/lessonsRepository.js";
import * as topicsRepo from "../repositories/topicsRepository.js";
import { ensureUniqueLessonSlug, ensureUniqueTopicSlug } from "../utils/slug.js";

export async function createTopicWithLessons(data) {
  return tx(async (q) => {
    const maxOrder = await topicsRepo.getMaxOrder(q);
    const order = typeof data.order === "number" ? data.order : maxOrder + 1;
    const slug = data.slug ? data.slug : await ensureUniqueTopicSlug(q, data.title);

    const topic = await topicsRepo.insert(q, { slug, title: data.title, order });

    const lessonsIn = data.lessons ?? [];
    const lessons = [];
    for (let i = 0; i < lessonsIn.length; i += 1) {
      const l = lessonsIn[i];
      const lessonOrder = typeof l.order === "number" ? l.order : i + 1;
      const lessonSlug = l.slug ? l.slug : await ensureUniqueLessonSlug(q, topic.id, l.title);
      const isPublic = typeof l.isPublic === "boolean" ? l.isPublic : true;
      lessons.push(
        await lessonsRepo.insert(q, {
          topicId: topic.id,
          slug: lessonSlug,
          title: l.title,
          contentMd: l.contentMd,
          order: lessonOrder,
          isPublic
        })
      );
    }

    return { topic, lessons };
  });
}

export async function updateTopicFull(topicId, data) {
  return tx(async (q) => {
    const existing = await q(`select id, slug, title, "order" from topics where id = $1`, [topicId]);
    if (!existing.rows[0]) return null;

    const row = existing.rows[0];
    const topic = await topicsRepo.updateFull(q, topicId, {
      slug: data.slug ? data.slug : row.slug,
      title: data.title ? data.title : row.title,
      order: typeof data.order === "number" ? data.order : row.order
    });

    const lessonsIn = data.lessons ?? [];
    const savedLessons = [];

    for (let i = 0; i < lessonsIn.length; i += 1) {
      const l = lessonsIn[i];
      const lessonOrder = typeof l.order === "number" ? l.order : i + 1;
      const isPublic = typeof l.isPublic === "boolean" ? l.isPublic : true;

      if (l.id) {
        const updated = await lessonsRepo.update(q, {
          id: l.id,
          topicId,
          slug: l.slug ?? null,
          title: l.title,
          contentMd: l.contentMd,
          order: lessonOrder,
          isPublic
        });
        if (updated) savedLessons.push(updated);
      } else {
        const lessonSlug = l.slug ? l.slug : await ensureUniqueLessonSlug(q, topicId, l.title);
        savedLessons.push(
          await lessonsRepo.insertAdmin(q, {
            topicId,
            slug: lessonSlug,
            title: l.title,
            contentMd: l.contentMd,
            order: lessonOrder,
            isPublic
          })
        );
      }
    }

    return { topic, lessons: savedLessons };
  });
}
