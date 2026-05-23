import { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Props = {
  size?: number;
  className?: string;
};

const FLOOR = 30;

function windows(
  bx: number,
  by: number,
  bw: number,
  bh: number,
  cols: number,
  rows: number
) {
  const pad = 2.2;
  const gap = 1.75;
  const innerW = bw - pad * 2;
  const innerH = bh - pad * 2;
  const cellW = (innerW - (cols - 1) * gap) / cols;
  const cellH = (innerH - (rows - 1) * gap) / rows;
  const cells: Array<{ x: number; y: number; w: number; h: number }> = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      cells.push({
        x: bx + pad + c * (cellW + gap),
        y: by + pad + r * (cellH + gap),
        w: cellW,
        h: cellH
      });
    }
  }
  return cells;
}

/** Один многоэтажный дом, линейный минималистичный стиль. */
export function LogoMark({ size = 44, className }: Props) {
  const rid = useId().replace(/:/g, "");
  const gradId = `rm-bld-${rid}`;
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const active = hover && !reduce;

  const s = size;
  const stroke = 1.75;

  const b = { x: 10, y: 3.5, w: 12, h: 26.5 };
  const winCells = windows(b.x, b.y, b.w, b.h, 3, 8);
  const originX = b.x + b.w / 2;

  return (
    <motion.div
      className={className}
      style={{ width: s, height: s }}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      animate={
        active
          ? { scale: 1.06, filter: "drop-shadow(0 0 10px rgba(216, 199, 165, 0.4))" }
          : { scale: 1, filter: "none" }
      }
      transition={{ type: "spring", stiffness: 380, damping: 20 }}
    >
      <svg
        width={s}
        height={s}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
        style={{ display: "block" }}
      >
        <defs>
          <linearGradient id={gradId} x1="2" y1={FLOOR} x2="30" y2="4" gradientUnits="userSpaceOnUse">
            <stop stopColor="#d8c7a5" />
            <stop offset="1" stopColor="#b08d57" />
          </linearGradient>
        </defs>

        <g stroke={`url(#${gradId})`} strokeWidth={stroke} strokeLinejoin="round">
          <motion.g
            style={{ transformOrigin: `${originX}px ${FLOOR}px` }}
            animate={
              active
                ? {
                    y: [0, -1.2, 0],
                    x: [0, -0.35, 0],
                    scaleY: [1, 1.04, 1]
                  }
                : { y: 0, x: 0, scaleY: 1 }
            }
            transition={
              active ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }
            }
          >
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" />
            {winCells.map((c, i) => (
              <motion.rect
                key={i}
                x={c.x}
                y={c.y}
                width={c.w}
                height={c.h}
                fill="none"
                initial={false}
                animate={active ? { opacity: [0.35, 1, 0.35] } : { opacity: 0.85 }}
                transition={
                  active
                    ? { duration: 1.15, repeat: Infinity, delay: (i % 3) * 0.09, ease: "easeInOut" }
                    : { duration: 0.2 }
                }
              />
            ))}
          </motion.g>
        </g>
      </svg>
    </motion.div>
  );
}
