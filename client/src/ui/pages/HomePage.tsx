import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { GlassCard } from "../components/GlassCard";
import { adminCreateTopicWithLessons, adminSaveTopicQuiz, getMyQuizResults, getTopics, type AdminQuizDraft, type Topic } from "../lib/api";
import { useAuth } from "../auth/AuthContext";

function makeEmptyQuiz(): AdminQuizDraft {
  return {
    title: "Тест по теме",
    description: "",
    questions: [
      {
        prompt: "",
        options: [
          { text: "", isCorrect: true },
          { text: "", isCorrect: false }
        ]
      }
    ]
  };
}

export function HomePage() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [perfectQuizIds, setPerfectQuizIds] = useState<Set<string>>(new Set());
  const [showCreate, setShowCreate] = useState(false);
  const [busyCreate, setBusyCreate] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [draftLessons, setDraftLessons] = useState<Array<{ title: string; contentMd: string }>>([
    { title: "", contentMd: "" }
  ]);
  const [enableQuiz, setEnableQuiz] = useState(true);
  const [draftQuiz, setDraftQuiz] = useState<AdminQuizDraft>(makeEmptyQuiz());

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

  const canAdmin = user?.role === "ADMIN";
  const canSubmitCreate = useMemo(() => {
    if (!canAdmin) return false;
    if (!newTopicTitle.trim()) return false;
    const clean = draftLessons
      .map((l) => ({ title: l.title.trim(), contentMd: l.contentMd.trim() }))
      .filter((l) => l.title && l.contentMd);
    if (clean.length === 0) return false;
    if (!enableQuiz) return true;
    if (!draftQuiz.title.trim()) return false;
    const okQuestions = draftQuiz.questions
      .map((q) => ({
        prompt: q.prompt.trim(),
        options: q.options.map((o) => ({ text: o.text.trim(), isCorrect: o.isCorrect }))
      }))
      .filter((q) => q.prompt && q.options.length >= 2 && q.options.every((o) => o.text));
    if (okQuestions.length === 0) return false;
    for (const q of okQuestions) {
      const correct = q.options.filter((o) => o.isCorrect).length;
      if (correct !== 1) return false;
    }
    return true;
  }, [canAdmin, draftLessons, newTopicTitle, draftQuiz, enableQuiz]);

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
                {user ? "" : "Войдите, чтобы сохранять прогресс и результаты"}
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

      {canAdmin && showCreate ? (
        <GlassCard className="p-6">
          <div className="text-xs font-medium text-white/70">Новая тема</div>
          <div className="mt-3">
            <div className="text-xs text-white/55">Название темы</div>
            <input
              value={newTopicTitle}
              onChange={(e) => setNewTopicTitle(e.target.value)}
              placeholder="Например: Право и сделки"
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#d8c7a5]/40"
            />
          </div>

          <div className="mt-5 text-xs font-medium text-white/70">Подтемы (уроки)</div>
          <div className="mt-3 space-y-3">
            {draftLessons.map((l, idx) => (
              <div key={idx} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-white/55">Подтема {idx + 1}</div>
                  {draftLessons.length > 1 ? (
                    <button
                      onClick={() => {
                        setDraftLessons((prev) => prev.filter((_, i) => i !== idx));
                      }}
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/15"
                      type="button"
                    >
                      Удалить
                    </button>
                  ) : null}
                </div>

                <div className="mt-3">
                  <div className="text-xs text-white/55">Название подтемы</div>
                  <input
                    value={l.title}
                    onChange={(e) => {
                      const v = e.target.value;
                      setDraftLessons((prev) => prev.map((x, i) => (i === idx ? { ...x, title: v } : x)));
                    }}
                    placeholder="Например: Риски сделки"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#d8c7a5]/40"
                  />
                </div>

                <div className="mt-3">
                  <div className="text-xs text-white/55">Текст подтемы</div>
                  <textarea
                    value={l.contentMd}
                    onChange={(e) => {
                      const v = e.target.value;
                      setDraftLessons((prev) => prev.map((x, i) => (i === idx ? { ...x, contentMd: v } : x)));
                    }}
                    placeholder="Можно Markdown"
                    rows={8}
                    className="mt-1 w-full resize-y rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#d8c7a5]/40"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              onClick={() => setDraftLessons((prev) => [...prev, { title: "", contentMd: "" }])}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/85 hover:bg-white/10"
              type="button"
              disabled={busyCreate}
            >
              Добавить подтему
            </button>

            <button
              onClick={async () => {
                setError(null);
                setBusyCreate(true);
                try {
                  const lessons = draftLessons
                    .map((x) => ({ title: x.title.trim(), contentMd: x.contentMd.trim() }))
                    .filter((x) => x.title && x.contentMd);
                  const created = await adminCreateTopicWithLessons({ title: newTopicTitle.trim(), lessons });
                  if (enableQuiz) {
                    const q = {
                      title: draftQuiz.title.trim(),
                      description: draftQuiz.description.trim(),
                      questions: draftQuiz.questions
                        .map((qq) => ({
                          prompt: qq.prompt.trim(),
                          options: qq.options.map((oo) => ({ text: oo.text.trim(), isCorrect: oo.isCorrect }))
                        }))
                        .filter((qq) => qq.prompt && qq.options.length >= 2 && qq.options.every((oo) => oo.text))
                    };
                    await adminSaveTopicQuiz(created.topic.id, q);
                  }
                  setShowCreate(false);
                  setNewTopicTitle("");
                  setDraftLessons([{ title: "", contentMd: "" }]);
                  setEnableQuiz(true);
                  setDraftQuiz(makeEmptyQuiz());
                  const t = await getTopics();
                  setTopics(t);
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Create failed");
                } finally {
                  setBusyCreate(false);
                }
              }}
              className="rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-5 py-2 text-sm font-semibold text-black/90 shadow-glow hover:opacity-95 disabled:opacity-60"
              disabled={!canSubmitCreate || busyCreate}
              type="button"
            >
              {busyCreate ? "Сохранение…" : "Создать тему"}
            </button>
          </div>

          <div className="mt-7 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium text-white/70">Тест</div>
              <label className="flex items-center gap-2 text-xs text-white/70">
                <input
                  type="checkbox"
                  checked={enableQuiz}
                  onChange={(e) => setEnableQuiz(e.target.checked)}
                  className="h-4 w-4 accent-[#d8c7a5]"
                />
                добавить тест
              </label>
            </div>

            {enableQuiz ? (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-6">
                    <div className="text-xs text-white/55">Название теста</div>
                    <input
                      value={draftQuiz.title}
                      onChange={(e) => setDraftQuiz((q) => ({ ...q, title: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
                    />
                  </div>
                  <div className="md:col-span-6">
                    <div className="text-xs text-white/55">Описание (необязательно)</div>
                    <input
                      value={draftQuiz.description}
                      onChange={(e) => setDraftQuiz((q) => ({ ...q, description: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {draftQuiz.questions.map((q, qi) => (
                    <div key={qi} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-white/55">Вопрос {qi + 1}</div>
                        {draftQuiz.questions.length > 1 ? (
                          <button
                            type="button"
                            disabled={busyCreate}
                            onClick={() =>
                              setDraftQuiz((prev) => ({
                                ...prev,
                                questions: prev.questions.filter((_, i) => i !== qi)
                              }))
                            }
                            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/15"
                          >
                            Удалить
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-3">
                        <div className="text-xs text-white/55">Текст вопроса</div>
                        <input
                          value={q.prompt}
                          onChange={(e) => {
                            const v = e.target.value;
                            setDraftQuiz((prev) => ({
                              ...prev,
                              questions: prev.questions.map((x, i) => (i === qi ? { ...x, prompt: v } : x))
                            }));
                          }}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
                        />
                      </div>

                      <div className="mt-4 space-y-2">
                        {q.options.map((o, oi) => (
                          <div key={oi} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`q-${qi}`}
                              checked={o.isCorrect}
                              onChange={() => {
                                setDraftQuiz((prev) => ({
                                  ...prev,
                                  questions: prev.questions.map((x, i) =>
                                    i !== qi
                                      ? x
                                      : {
                                          ...x,
                                          options: x.options.map((oo, j) => ({ ...oo, isCorrect: j === oi }))
                                        }
                                  )
                                }));
                              }}
                              className="h-4 w-4 accent-[#d8c7a5]"
                            />
                            <input
                              value={o.text}
                              onChange={(e) => {
                                const v = e.target.value;
                                setDraftQuiz((prev) => ({
                                  ...prev,
                                  questions: prev.questions.map((x, i) =>
                                    i !== qi
                                      ? x
                                      : {
                                          ...x,
                                          options: x.options.map((oo, j) => (j === oi ? { ...oo, text: v } : oo))
                                        }
                                  )
                                }));
                              }}
                              placeholder={`Вариант ${oi + 1}`}
                              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
                            />
                            {q.options.length > 2 ? (
                              <button
                                type="button"
                                disabled={busyCreate}
                                onClick={() => {
                                  setDraftQuiz((prev) => ({
                                    ...prev,
                                    questions: prev.questions.map((x, i) =>
                                      i !== qi ? x : { ...x, options: x.options.filter((_, j) => j !== oi) }
                                    )
                                  }));
                                }}
                                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/15"
                              >
                                −
                              </button>
                            ) : null}
                          </div>
                        ))}
                        <button
                          type="button"
                          disabled={busyCreate}
                          onClick={() => {
                            setDraftQuiz((prev) => ({
                              ...prev,
                              questions: prev.questions.map((x, i) =>
                                i !== qi ? x : { ...x, options: [...x.options, { text: "", isCorrect: false }] }
                              )
                            }));
                          }}
                          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/10"
                        >
                          Добавить вариант
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={busyCreate}
                  onClick={() =>
                    setDraftQuiz((prev) => ({
                      ...prev,
                      questions: [
                        ...prev.questions,
                        {
                          prompt: "",
                          options: [
                            { text: "", isCorrect: true },
                            { text: "", isCorrect: false }
                          ]
                        }
                      ]
                    }))
                  }
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/85 hover:bg-white/10"
                >
                  Добавить вопрос
                </button>
              </div>
            ) : (
              <div className="mt-3 text-sm text-white/55">Тест не будет создан.</div>
            )}
          </div>
        </GlassCard>
      ) : null}

      <div className="space-y-3">
        <div className="font-display text-2xl font-semibold tracking-[-0.01em] text-white/90 md:text-3xl">
          Открой уроки и закрепи знания
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs text-white/55 uppercase tracking-[0.14em]">темы</div>
          {canAdmin ? (
            <button
              onClick={() => {
                setError(null);
                setShowCreate((v) => !v);
                if (!showCreate) {
                  setNewTopicTitle("");
                  setDraftLessons([{ title: "", contentMd: "" }]);
                  setEnableQuiz(true);
                  setDraftQuiz(makeEmptyQuiz());
                }
              }}
              className="rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-4 py-2 text-sm font-semibold text-black/90 shadow-glow hover:opacity-95"
              type="button"
            >
              {showCreate ? "Закрыть" : "Добавить"}
            </button>
          ) : null}
        </div>
      </div>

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
                  {isSkeleton ? (
                    <div className="mt-2 text-sm text-white/60">Загрузка…</div>
                  ) : null}
                </div>
                <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.02] px-5 py-3">
                  <div className="text-xs text-white/50">{isSkeleton ? "…" : ""}</div>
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

