import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { GlassCard } from "../components/GlassCard";
import {
  adminDeleteTopic,
  adminGetTopicFullBySlug,
  adminGetTopicQuiz,
  adminSaveTopicFull,
  adminSaveTopicQuiz,
  getMyQuizStatus,
  getTopic,
  type AdminQuizDraft,
  type Lesson,
  type Quiz
} from "../lib/api";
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

export function TopicPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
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
  const [adminMode, setAdminMode] = useState<"view" | "edit">("view");
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminTopicTitle, setAdminTopicTitle] = useState("");
  const [adminLessons, setAdminLessons] = useState<Array<{ id?: string; title: string; contentMd: string }>>([]);
  const [adminEnableQuiz, setAdminEnableQuiz] = useState(true);
  const [adminQuiz, setAdminQuiz] = useState<AdminQuizDraft>(makeEmptyQuiz());
  const [adminQuizLocked, setAdminQuizLocked] = useState(false);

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

  const canAdmin = user?.role === "ADMIN";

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
        <div className="flex items-center gap-2">
          {canAdmin ? (
            <>
              <button
                onClick={async () => {
                  if (!slug) return;
                  setError(null);
                  setAdminBusy(true);
                  try {
                    const full = await adminGetTopicFullBySlug(slug);
                    setAdminTopicTitle(full.topic.title);
                    setAdminLessons(full.lessons.sort((a, b) => a.order - b.order).map((l) => ({ id: l.id, title: l.title, contentMd: l.contentMd })));
                    const q = await adminGetTopicQuiz(full.topic.id);
                    if (q.quiz) {
                      setAdminEnableQuiz(true);
                      setAdminQuiz({
                        title: q.quiz.title,
                        description: q.quiz.description ?? "",
                        questions: q.quiz.questions
                          .sort((a, b) => a.order - b.order)
                          .map((qq) => ({
                            prompt: qq.prompt,
                            options: qq.options
                              .sort((a, b) => a.order - b.order)
                              .map((oo) => ({ text: oo.text, isCorrect: oo.isCorrect }))
                          }))
                      });
                    } else {
                      setAdminEnableQuiz(true);
                      setAdminQuiz(makeEmptyQuiz());
                    }
                    setAdminQuizLocked(false);
                    setAdminMode("edit");
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Failed to load");
                  } finally {
                    setAdminBusy(false);
                  }
                }}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10 disabled:opacity-60"
                disabled={adminBusy}
                type="button"
              >
                Редактировать
              </button>
              <button
                onClick={async () => {
                  if (!confirm(`Удалить тему «${topic.title}»? Удалятся и уроки/тесты этой темы.`)) return;
                  setError(null);
                  setAdminBusy(true);
                  try {
                    await adminDeleteTopic(topic.id);
                    navigate("/");
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Delete failed");
                  } finally {
                    setAdminBusy(false);
                  }
                }}
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/15 disabled:opacity-60"
                disabled={adminBusy}
                type="button"
              >
                Удалить
              </button>
            </>
          ) : null}
          <Link
            to="/"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10"
          >
            На главную
          </Link>
        </div>
      </div>

      {canAdmin && adminMode === "edit" ? (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-white/55">Редактирование</div>
              <div className="mt-1 text-sm font-semibold text-white/85">Тема и подтемы</div>
            </div>
            <button
              onClick={() => setAdminMode("view")}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10"
              type="button"
              disabled={adminBusy}
            >
              Закрыть
            </button>
          </div>

          <div className="mt-4">
            <div className="text-xs text-white/55">Название темы</div>
            <input
              value={adminTopicTitle}
              onChange={(e) => setAdminTopicTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
            />
          </div>

          <div className="mt-5 text-xs font-medium text-white/70">Подтемы (уроки)</div>
          <div className="mt-3 space-y-3">
            {adminLessons.map((l, idx) => (
              <div key={l.id ?? idx} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-white/55">Подтема {idx + 1}</div>
                  {adminLessons.length > 1 ? (
                    <button
                      onClick={() => setAdminLessons((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/15"
                      type="button"
                      disabled={adminBusy}
                    >
                      Удалить
                    </button>
                  ) : null}
                </div>
                <div className="mt-3">
                  <div className="text-xs text-white/55">Название</div>
                  <input
                    value={l.title}
                    onChange={(e) => {
                      const v = e.target.value;
                      setAdminLessons((prev) => prev.map((x, i) => (i === idx ? { ...x, title: v } : x)));
                    }}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
                  />
                </div>
                <div className="mt-3">
                  <div className="text-xs text-white/55">Текст</div>
                  <textarea
                    value={l.contentMd}
                    onChange={(e) => {
                      const v = e.target.value;
                      setAdminLessons((prev) => prev.map((x, i) => (i === idx ? { ...x, contentMd: v } : x)));
                    }}
                    rows={8}
                    className="mt-1 w-full resize-y rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              onClick={() => setAdminLessons((prev) => [...prev, { title: "", contentMd: "" }])}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/85 hover:bg-white/10"
              type="button"
              disabled={adminBusy}
            >
              Добавить подтему
            </button>

            <button
              onClick={async () => {
                setError(null);
                setAdminBusy(true);
                try {
                  const lessons = adminLessons
                    .map((x, i) => ({
                      id: x.id,
                      title: x.title.trim(),
                      contentMd: x.contentMd.trim(),
                      order: i + 1
                    }))
                    .filter((x) => x.title && x.contentMd);
                  const saved = await adminSaveTopicFull(topic.id, { title: adminTopicTitle.trim(), lessons });

                  if (adminEnableQuiz) {
                    const q = {
                      title: adminQuiz.title.trim(),
                      description: adminQuiz.description.trim(),
                      questions: adminQuiz.questions
                        .map((qq) => ({
                          prompt: qq.prompt.trim(),
                          options: qq.options.map((oo) => ({ text: oo.text.trim(), isCorrect: oo.isCorrect }))
                        }))
                        .filter((qq) => qq.prompt && qq.options.length >= 2 && qq.options.every((oo) => oo.text))
                    };
                    try {
                      await adminSaveTopicQuiz(topic.id, q);
                      setAdminQuizLocked(false);
                    } catch (e) {
                      const msg = e instanceof Error ? e.message : "Quiz save failed";
                      if (msg.includes("locked") || msg.includes("attempts") || msg.includes("409")) {
                        setAdminQuizLocked(true);
                      } else {
                        throw e;
                      }
                    }
                  }

                  setAdminMode("view");
                  setTopic((prev) =>
                    prev
                      ? {
                          ...prev,
                          title: saved.topic.title,
                          lessons: saved.lessons.map((l) => ({ id: l.id, slug: l.slug, title: l.title, order: l.order }))
                        }
                      : prev
                  );
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Save failed");
                } finally {
                  setAdminBusy(false);
                }
              }}
              className="rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-5 py-2 text-sm font-semibold text-black/90 shadow-glow hover:opacity-95 disabled:opacity-60"
              type="button"
              disabled={adminBusy || !adminTopicTitle.trim()}
            >
              {adminBusy ? "Сохранение…" : "Сохранить"}
            </button>
          </div>

          <div className="mt-7 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium text-white/70">Тест</div>
              <label className="flex items-center gap-2 text-xs text-white/70">
                <input
                  type="checkbox"
                  checked={adminEnableQuiz}
                  onChange={(e) => setAdminEnableQuiz(e.target.checked)}
                  className="h-4 w-4 accent-[#d8c7a5]"
                />
                включить
              </label>
            </div>

            {adminQuizLocked ? (
              <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-100">
                По этому тесту уже есть попытки. Вопросы/варианты менять нельзя (чтобы не ломать результаты). Можно оставить как есть.
              </div>
            ) : null}

            {adminEnableQuiz ? (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-6">
                    <div className="text-xs text-white/55">Название теста</div>
                    <input
                      value={adminQuiz.title}
                      onChange={(e) => setAdminQuiz((q) => ({ ...q, title: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
                      disabled={adminBusy}
                    />
                  </div>
                  <div className="md:col-span-6">
                    <div className="text-xs text-white/55">Описание (необязательно)</div>
                    <input
                      value={adminQuiz.description}
                      onChange={(e) => setAdminQuiz((q) => ({ ...q, description: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
                      disabled={adminBusy}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {adminQuiz.questions.map((q, qi) => (
                    <div key={qi} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-white/55">Вопрос {qi + 1}</div>
                        {adminQuiz.questions.length > 1 ? (
                          <button
                            type="button"
                            disabled={adminBusy || adminQuizLocked}
                            onClick={() =>
                              setAdminQuiz((prev) => ({
                                ...prev,
                                questions: prev.questions.filter((_, i) => i !== qi)
                              }))
                            }
                            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/15 disabled:opacity-60"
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
                            setAdminQuiz((prev) => ({
                              ...prev,
                              questions: prev.questions.map((x, i) => (i === qi ? { ...x, prompt: v } : x))
                            }));
                          }}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#d8c7a5]/40"
                          disabled={adminBusy || adminQuizLocked}
                        />
                      </div>

                      <div className="mt-4 space-y-2">
                        {q.options.map((o, oi) => (
                          <div key={oi} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`edit-q-${qi}`}
                              checked={o.isCorrect}
                              onChange={() => {
                                setAdminQuiz((prev) => ({
                                  ...prev,
                                  questions: prev.questions.map((x, i) =>
                                    i !== qi
                                      ? x
                                      : { ...x, options: x.options.map((oo, j) => ({ ...oo, isCorrect: j === oi })) }
                                  )
                                }));
                              }}
                              className="h-4 w-4 accent-[#d8c7a5]"
                              disabled={adminBusy || adminQuizLocked}
                            />
                            <input
                              value={o.text}
                              onChange={(e) => {
                                const v = e.target.value;
                                setAdminQuiz((prev) => ({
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
                              disabled={adminBusy || adminQuizLocked}
                            />
                            {q.options.length > 2 ? (
                              <button
                                type="button"
                                disabled={adminBusy || adminQuizLocked}
                                onClick={() => {
                                  setAdminQuiz((prev) => ({
                                    ...prev,
                                    questions: prev.questions.map((x, i) =>
                                      i !== qi ? x : { ...x, options: x.options.filter((_, j) => j !== oi) }
                                    )
                                  }));
                                }}
                                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/15 disabled:opacity-60"
                              >
                                −
                              </button>
                            ) : null}
                          </div>
                        ))}
                        <button
                          type="button"
                          disabled={adminBusy || adminQuizLocked}
                          onClick={() => {
                            setAdminQuiz((prev) => ({
                              ...prev,
                              questions: prev.questions.map((x, i) =>
                                i !== qi ? x : { ...x, options: [...x.options, { text: "", isCorrect: false }] }
                              )
                            }));
                          }}
                          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/10 disabled:opacity-60"
                        >
                          Добавить вариант
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={adminBusy || adminQuizLocked}
                  onClick={() =>
                    setAdminQuiz((prev) => ({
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
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/85 hover:bg-white/10 disabled:opacity-60"
                >
                  Добавить вопрос
                </button>
              </div>
            ) : (
              <div className="mt-3 text-sm text-white/55">Тест не будет изменён.</div>
            )}
          </div>
        </GlassCard>
      ) : null}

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

