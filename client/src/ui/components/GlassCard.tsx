import type { PropsWithChildren } from "react";

export function GlassCard({
  children,
  className
}: PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={[
        "relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_18px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl",
        className ?? ""
      ].join(" ")}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_circle_at_20%_0%,rgba(216,199,165,0.14),transparent_46%),radial-gradient(800px_circle_at_90%_30%,rgba(176,141,87,0.10),transparent_52%)]" />
      <div className="relative">{children}</div>
    </div>
  );
}

