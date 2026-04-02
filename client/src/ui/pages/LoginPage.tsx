import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GlassCard } from "../components/GlassCard";
import { useAuth } from "../auth/AuthContext";
import { validateEmail } from "../lib/validation";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailIssues, setEmailIssues] = useState<string[]>([]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const emailCheck = validateEmail(email);
    setEmailIssues(emailCheck.issues);
    if (!emailCheck.ok) return;

    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <GlassCard className="p-7">
        <div className="text-xs text-white/55">Аккаунт ReMind</div>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-[-0.01em]">
          Вход
        </h2>

        <form className="mt-6 space-y-3" onSubmit={onSubmit}>
          <label className="block">
            <div className="mb-1 text-xs text-white/60">Email</div>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white/90 outline-none ring-0 placeholder:text-white/35 focus:border-[#d8c7a5]/40"
              placeholder="name@example.com"
              autoComplete="email"
            />
          </label>
          {emailIssues.length ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
              {emailIssues.map((t) => (
                <div key={t}>- {t}</div>
              ))}
            </div>
          ) : null}

          <label className="block">
            <div className="mb-1 text-xs text-white/60">Пароль</div>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white/90 outline-none ring-0 placeholder:text-white/35 focus:border-[#d8c7a5]/40"
              placeholder="Пароль"
              autoComplete="current-password"
            />
          </label>

          {error ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          ) : null}

          <button
            disabled={busy}
            className="w-full rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-3 py-3 text-sm font-semibold tracking-wide text-black/90 shadow-glow disabled:opacity-60"
            type="submit"
          >
            {busy ? "Подождите…" : "Войти"}
          </button>

          <div className="pt-2 text-center text-xs text-white/55">
            Нет аккаунта?{" "}
            <Link to="/register" className="text-white/80 hover:text-white">
              Зарегистрироваться
            </Link>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}

