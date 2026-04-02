import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { GlassCard } from "../components/GlassCard";
import { getMyQuizResults, getTopics, type Topic } from "../lib/api";
import { useAuth } from "../auth/AuthContext";

export function HomePage() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [perfectQuizIds, setPerfectQuizIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let alive = true;
    getTopics()
      .then((t) => {
        if (!alive) return;
        setTopics(t);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "Failed to load");
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    if (!user) {
      setPerfectQuizIds(new Set());
      return () => {
        alive = false;
      };
    }
    getMyQuizResults()
      .then((results) => {
        if (!alive) return;
        setPerfectQuizIds(new Set(results.filter((r) => r.perfect).map((r) => r.quizId)));
      })
      .catch(() => {
        if (!alive) return;
        setPerfectQuizIds(new Set());
      });
    return () => {
      alive = false;
    };
  }, [user]);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03] p-6 shadow-[0_30px_120px_rgba(0,0,0,0.55)] backdrop-blur-xl md:p-10">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_20%_20%,rgba(255,255,255,0.07),transparent_55%),radial-gradient(900px_circle_at_85%_10%,rgba(216,199,165,0.18),transparent_60%),radial-gradient(900px_circle_at_45%_95%,rgba(176,141,87,0.12),transparent_55%)]" />
          <div className="rm-grid absolute inset-0 opacity-[0.55]" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/15 to-black/55" />
        </div>

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
              <span className="h-2 w-2 rounded-full bg-emerald-400/90" />
              ReMind • обучение • тесты
            </div>

            <div className="mt-5 font-display text-[44px] font-semibold leading-[0.92] tracking-[-0.02em] md:text-[70px]">
              <div className="uppercase tracking-[0.08em] text-white/55 text-[12px] md:text-[13px]">
                умное пособие + контроль знаний
              </div>
              <div className="mt-3">
                <span className="bg-gradient-to-r from-white via-white to-white/55 bg-clip-text text-transparent">
                  ReMind
                </span>
              </div>
              <div className="mt-4 text-white/80 text-[16px] leading-relaxed md:text-[18px]">
                Учись по темам, проходи короткие уроки и фиксируй результат тестом.
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Link
                to={topics?.[0]?.slug ? `/topics/${topics[0].slug}` : "/"}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-4 py-3 text-sm font-semibold text-black/90 shadow-glow hover:opacity-95"
              >
                Начать обучение
              </Link>
              <div className="text-xs text-white/55">
                {user ? `Вы вошли: ${user.email}` : "Войдите, чтобы сохранять прогресс и результаты"}
              </div>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="grid gap-3">
              <GlassCard className="p-0">
                <div className="p-5">
                  <div className="text-xs font-medium text-white/65 uppercase tracking-[0.14em]">
                    Что мы делаем
                  </div>
                  <div className="font-display mt-2 text-lg font-semibold tracking-[-0.01em] text-white/90">
                    Понятно. Быстро. С фиксацией результата.
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-white/10 bg-white/[0.02] p-5">
                  {[
                    { h: "Теория", t: "Структура по темам" },
                    { h: "Тесты", t: "Проверка после уроков" },
                    { h: "Статус", t: "100% отмечается" },
                    { h: "Повтор", t: "Перепройти в один клик" }
                  ].map((x) => (
                    <div
                      key={x.h}
                      className="rounded-xl border border-white/10 bg-white/5 p-3"
                    >
                      <div className="text-xs font-semibold text-white/85">{x.h}</div>
                      <div className="mt-1 text-[11px] leading-snug text-white/55">
                        {x.t}
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                <div className="text-xs text-white/55 uppercase tracking-[0.14em]">
                  Сценарий
                </div>
                <div className="mt-2 grid gap-2">
                  {[
                    "Открыл тему → выбрал урок",
                    "Прочитал → перешёл «Далее по теме»",
                    "На последнем уроке → «Пройти тест по теме»"
                  ].map((t) => (
                    <div key={t} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/70">
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(topics ?? Array.from({ length: 2 })).map((t, idx) => {
          const isSkeleton = topics === null;
          const title = isSkeleton ? "Загрузка темы…" : (t as Topic).title;
          const topicNum = isSkeleton ? 0 : (t as Topic).topicNumber;
          const slug = isSkeleton ? "" : (t as Topic).slug;
          const quizId = isSkeleton ? null : (t as Topic).quizId;
          const isPerfect = Boolean(quizId && perfectQuizIds.has(quizId));
          return (
            <motion.div
              key={isSkeleton ? `s-${idx}` : slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
            >
              <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_18px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_circle_at_30%_0%,rgba(255,255,255,0.06),transparent_45%),radial-gradient(900px_circle_at_85%_35%,rgba(216,199,165,0.14),transparent_52%),radial-gradient(900px_circle_at_40%_120%,rgba(176,141,87,0.10),transparent_55%)] opacity-90" />
                <div className="p-5">
                  <div className="text-xs text-white/55">
                    {isSkeleton ? "Тема" : `Тема ${topicNum}`}
                  </div>
                  <div className="font-display mt-1 text-lg font-semibold tracking-[-0.01em]">
                    {isSkeleton ? title : `${topicNum}. ${title}`}
                  </div>
                  <div className="mt-2 text-sm text-white/60">
                    {isSkeleton
                      ? "Загрузка…"
                      : "Открой уроки и закрепи знания."}
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.02] px-5 py-3">
                  <div className="text-xs text-white/50">
                    {isSkeleton ? "…" : `/${slug}`}
                  </div>
                  {isSkeleton ? (
                    <div className="h-8 w-28 animate-pulse rounded-xl bg-white/10" />
                  ) : (
                    <div className="flex items-center gap-2">
                      {isPerfect ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#d8c7a5]/25 bg-[#d8c7a5]/10 px-2 py-1 text-[11px] font-semibold text-[#e7c08a]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#d8c7a5]" />
                          пройдено
                        </span>
                      ) : null}
                      <Link
                        to={`/topics/${slug}`}
                        className="rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/15"
                      >
                        Открыть
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      ) : null}
    </div>
  );
}

