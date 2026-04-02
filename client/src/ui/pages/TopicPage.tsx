import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GlassCard } from "../components/GlassCard";
import { getMyQuizStatus, getTopic, type Lesson, type Quiz } from "../lib/api";
import { useAuth } from "../auth/AuthContext";

export function TopicPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [topic, setTopic] = useState<{
    id: string;
    slug: string;
    title: string;
    order: number;
    topicNumber: number;
    lessons: Lesson[];
    quizzes: Quiz[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quizStatus, setQuizStatus] = useState<{
    bestScore: number;
    maxScore: number;
    perfect: boolean;
    attemptsCount: number;
  } | null>(null);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    getTopic(slug)
      .then((t) => {
        if (!alive) return;
        setTopic(t);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "Failed to load");
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  const quizId = useMemo(() => topic?.quizzes?.[0]?.id ?? null, [topic]);

  useEffect(() => {
    let alive = true;
    if (!quizId || !user) {
      setQuizStatus(null);
      return () => {
        alive = false;
      };
    }
    getMyQuizStatus(quizId)
      .then((s) => {
        if (!alive) return;
        setQuizStatus(s);
      })
      .catch(() => {
        if (!alive) return;
        setQuizStatus(null);
      });
    return () => {
      alive = false;
    };
  }, [quizId, user]);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
        {error}
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <GlassCard className="h-40 animate-pulse" />
        <GlassCard className="h-40 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-white/55">Тема {topic.topicNumber}</div>
          <h2 className="font-display mt-1 text-3xl font-semibold tracking-[-0.01em]">
            {topic.topicNumber}. {topic.title}
          </h2>
          <div className="mt-2 text-sm text-white/60">Уроки (теория) и тесты.</div>
        </div>
        <Link
          to="/"
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10"
        >
          На главную
        </Link>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-xl">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-xs text-white/55">Тест по теме</div>
            <div className="mt-1 text-sm font-semibold text-white/85">
              {topic.quizzes[0]?.title ?? "Тест скоро появится"}
            </div>
            {topic.quizzes[0]?.description ? (
              <div className="mt-1 text-xs text-white/55">
                {topic.quizzes[0].description}
              </div>
            ) : null}
            {quizId && quizStatus?.attemptsCount ? (
              <div className="mt-2 flex items-center gap-2 text-xs">
                {quizStatus.perfect ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#d8c7a5]/25 bg-[#d8c7a5]/10 px-2 py-1 font-semibold text-[#e7c08a]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d8c7a5]" />
                    пройдено
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-white/70">
                    лучший результат: {quizStatus.bestScore}/{quizStatus.maxScore}
                  </span>
                )}
              </div>
            ) : null}
          </div>
          {topic.quizzes[0] ? (
            <Link
              to={`/quizzes/${topic.quizzes[0].id}`}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-4 py-3 text-sm font-semibold text-black/90 shadow-glow hover:opacity-95"
            >
              {quizStatus?.attemptsCount ? "Перепройти тест" : "Начать тест"}
            </Link>
          ) : (
            <div className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/60">
              Скоро
            </div>
          )}
        </div>
      </div>

      <GlassCard>
        <div className="text-xs font-medium text-white/70">Теория</div>
        <div className="mt-3 space-y-2">
          {topic.lessons.length ? (
            topic.lessons.map((l) => (
              <Link
                key={l.id}
                to={`/lessons/${topic.slug}/${l.slug}`}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white/80 hover:bg-white/10"
              >
                <span className="font-medium">{l.title}</span>
                <span className="text-xs text-white/50">читать</span>
              </Link>
            ))
          ) : (
            <div className="text-sm text-white/55">Уроков пока нет.</div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

