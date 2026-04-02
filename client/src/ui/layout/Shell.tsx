import type { PropsWithChildren } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../auth/AuthContext";

export function Shell({ children }: PropsWithChildren) {
  const location = useLocation();
  const { user, isLoading, logout } = useAuth();
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";
  const sectionLabel =
    isAuthPage ? "" : location.pathname === "/" ? "" : "Навигация";

  return (
    <div className="min-h-screen bg-rm-bg text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-56 left-1/2 h-[620px] w-[620px] -translate-x-1/2 rounded-full bg-[#6b5b3a]/25 blur-[120px]" />
        <div className="absolute -bottom-72 left-16 h-[620px] w-[620px] rounded-full bg-[#b08d57]/10 blur-[140px]" />
        <div className="absolute right-10 top-28 h-[520px] w-[520px] rounded-full bg-[#d8c7a5]/10 blur-[140px]" />
      </div>

      <header className="sticky top-0 z-50 border-b border-white/10 bg-rm-bg/65 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="group flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#d8c7a5] to-[#b08d57] shadow-glow" />
            <div className="leading-tight">
              <div className="font-display text-sm font-semibold tracking-[0.12em] uppercase text-white/90">
                ReMind
              </div>
              <div className="text-xs text-white/55">учебная платформа</div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {sectionLabel ? (
              <div className="hidden text-xs text-white/55 md:block">{sectionLabel}</div>
            ) : null}
            {isLoading ? (
              <div className="hidden h-8 w-32 animate-pulse rounded-xl bg-white/10 md:block" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <div className="hidden rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/75 md:block">
                  {user.email}
                  <span className="ml-2 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-white/65">
                    {user.role}
                  </span>
                </div>
                <button
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10"
                  onClick={() => void logout()}
                >
                  Выйти
                </button>
              </div>
            ) : (
              !isAuthPage ? (
                <div className="flex items-center gap-2">
                  <Link
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10"
                    to="/login"
                  >
                    Вход
                  </Link>
                  <Link
                    className="rounded-xl bg-gradient-to-r from-[#d8c7a5] to-[#b08d57] px-3 py-2 text-xs font-semibold text-black/90 shadow-glow hover:opacity-95"
                    to="/register"
                  >
                    Регистрация
                  </Link>
                </div>
              ) : null
            )}
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-5 pb-16 pt-8">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}

