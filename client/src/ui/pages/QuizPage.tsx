import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { GlassCard } from "../components/GlassCard";
import { getQuiz, submitQuiz, type QuizQuestion } from "../lib/api";
import { useAuth } from "../auth/AuthContext";

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function QuizPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState<{
    id: string;
    title: string;
    description: string | null;
    questions: QuizQuestion[];
  } | null>(null);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ score: number; maxScore: number } | null>(null);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    if (!quizId) return;
    let alive = true;
    getQuiz(quizId)
      .then((q) => {
        if (!alive) return;
        setQuiz({
          ...q,
          questions: q.questions.map((qq) => ({ ...qq, options: shuffle(qq.options) }))
        });
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "Failed to load");
      });
    return () => {
      alive = false;
    };
  }, [quizId]);

  const answeredCount = useMemo(() => Object.keys(selected).length, [selected]);

  async function onSubmit() {
    if (!quizId || !quiz) return;
    if (!user) {
      navigate("/login");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const answers = quiz.questions
        .map((q) => ({
          questionId: q.id,
          answerOptionId: selected[q.id]
        }))
        .filter((a) => Boolean(a.answerOptionId));

      const r = await submitQuiz(quizId, answers);
      setResult(r);
      setShowResult(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submit failed");
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
        {error}
      </div>
    );
  }

  if (!quiz) return <GlassCard className="h-[360px] animate-pulse" />;

  const pct = result ? Math.round((result.score / Math.max(result.maxScore, 1)) * 100) : 0;
  const isPerfect = result ? result.score === result.maxScore : false;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-white/55">Тест</div>
          <h2 className="font-display mt-1 text-3xl font-semibold tracking-[-0.01em]">
            {quiz.title}
          </h2>
          {quiz.description ? (
            <div className="mt-2 text-sm text-white/60">{quiz.description}</div>
          ) : null}
        </div>
        <Link
          to="/"
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10"
        >
          На главную
        </Link>
      </div>

      <GlassCard className="p-6">
        <div className="space-y-4">
          {quiz.questions.map((q, idx) => (
            <div key={q.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="text-xs text-white/55">Вопрос {idx + 1}</div>
              <div className="mt-1 text-sm font-semibold text-white/85">{q.prompt}</div>
              <div className="mt-3 grid gap-2">
                {q.options.map((o) => {
                  const active = selected[q.id] === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setSelected((s) => ({ ...s, [q.id]: o.id }))}
                      className={[
                        "text-left rounded-xl border px-3 py-3 text-sm transition",
                        active
                          ? "border-[#d8c7a5]/35 bg-white/10 text-white"
                          : "border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
                      ].join(" ")}
                    >
                      {o.text}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="text-xs text-white/55">
            Отмечено: <span className="text-white/80">{answeredCount}</span> /{" "}
            <span className="text-white/80">{quiz.questions.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void onSubmit()}
              className="rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-4 py-3 text-sm font-semibold text-black/90 shadow-glow disabled:opacity-60"
            >
              {user ? (busy ? "Проверяем…" : "Завершить тест") : "Войти и пройти"}
            </button>
          </div>
        </div>
      </GlassCard>

      {showResult && result ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-5">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowResult(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="relative w-full max-w-lg"
          >
            <GlassCard className="p-7">
              <div className="text-xs text-white/55">Результат</div>
              <div className="font-display mt-2 text-3xl font-semibold tracking-[-0.01em]">
                {pct}%
              </div>
              <div className="mt-2 text-sm text-white/70">
                {result.score} / {result.maxScore}
              </div>
              <div className="mt-5 flex flex-col gap-2 md:flex-row md:items-center">
                <Link
                  to="/"
                  className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/85 hover:bg-white/10"
                >
                  К темам
                </Link>
                {!isPerfect ? (
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-4 py-3 text-sm font-semibold text-black/90 shadow-glow hover:opacity-95"
                    onClick={() => {
                      setSelected({});
                      setResult(null);
                      setShowResult(false);
                      setQuiz((q) =>
                        q
                          ? {
                              ...q,
                              questions: q.questions.map((qq) => ({
                                ...qq,
                                options: shuffle(qq.options)
                              }))
                            }
                          : q
                      );
                    }}
                  >
                    Перепройти
                  </button>
                ) : null}
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80 hover:bg-white/10"
                  onClick={() => setShowResult(false)}
                >
                  Закрыть
                </button>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      ) : null}
    </div>
  );
}

