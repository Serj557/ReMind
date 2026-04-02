import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { GlassCard } from "../components/GlassCard";
import { getLesson, getTopic, type Lesson, type Quiz } from "../lib/api";

export function LessonPage() {
  const { topicSlug, lessonSlug } = useParams();
  const [lesson, setLesson] = useState<{
    id: string;
    slug: string;
    title: string;
    contentMd: string;
    order: number;
  } | null>(null);
  const [lessonsInTopic, setLessonsInTopic] = useState<Lesson[] | null>(null);
  const [topicInfo, setTopicInfo] = useState<{
    topicNumber: number;
    title: string;
  } | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!topicSlug || !lessonSlug) return;
    let alive = true;
    Promise.all([getLesson(topicSlug, lessonSlug), getTopic(topicSlug)])
      .then(([l, topic]) => {
        if (!alive) return;
        setLesson(l);
        setLessonsInTopic(topic.lessons);
        setTopicInfo({
          topicNumber: topic.topicNumber,
          title: topic.title
        });
        setQuiz(topic.quizzes[0] ?? null);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "Failed to load");
      });
    return () => {
      alive = false;
    };
  }, [topicSlug, lessonSlug]);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
        {error}
      </div>
    );
  }

  if (!lesson) {
    return <GlassCard className="h-[360px] animate-pulse" />;
  }

  const nextLesson = (() => {
    if (!lessonsInTopic) return null;
    const idx = lessonsInTopic.findIndex((l) => l.slug === lesson.slug);
    if (idx < 0) return null;
    return lessonsInTopic[idx + 1] ?? null;
  })();

  const isLastLesson = lessonsInTopic
    ? lessonsInTopic.length > 0 &&
      lessonsInTopic[lessonsInTopic.length - 1]?.slug === lesson.slug
    : false;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          {topicInfo ? (
            <div className="text-xs text-white/55">
              Тема {topicInfo.topicNumber}. {topicInfo.title}
            </div>
          ) : null}
          <div className={`text-xs text-white/55 ${topicInfo ? "mt-1" : ""}`}>
            Урок
          </div>
          <h2 className="font-display mt-1 text-3xl font-semibold tracking-[-0.01em]">
            {lesson.title}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10"
          >
            На главную
          </Link>
          <Link
            to={`/topics/${topicSlug}`}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10"
          >
            К теме
          </Link>
        </div>
      </div>

      <GlassCard className="p-6">
        <article className="prose prose-invert max-w-none prose-headings:font-display prose-headings:tracking-[-0.01em] prose-p:text-white/75 prose-li:text-white/75 prose-strong:text-white prose-a:text-[#d8c7a5] hover:prose-a:text-[#e7c08a]">
          <ReactMarkdown>{lesson.contentMd}</ReactMarkdown>
        </article>
      </GlassCard>

      <div className="flex items-center justify-end">
        {nextLesson ? (
          <Link
            to={`/lessons/${topicSlug}/${nextLesson.slug}`}
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-4 py-3 text-sm font-semibold text-black/90 shadow-glow hover:opacity-95"
          >
            Далее по теме
            <span className="max-w-[320px] truncate text-white/90">
              — {nextLesson.title}
            </span>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            {isLastLesson && quiz ? (
              <Link
                to={`/quizzes/${quiz.id}`}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-4 py-3 text-sm font-semibold text-black/90 shadow-glow hover:opacity-95"
              >
                Пройти тест по теме
              </Link>
            ) : null}
            <Link
              to={`/topics/${topicSlug}`}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80 hover:bg-white/10"
            >
              Вернуться к теме
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

