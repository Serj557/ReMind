import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Props = {
  size?: number;
  className?: string;
};

const COL = {
  wallL: "#9a8a72",
  wallR: "#d8c7a5",
  wallF: "#c9b896",
  wallB: "#8c7c66",
  roof: "#c4b49a",
  roofInset: "#a8967e",
  win: "#453828",
  base: "#2c241c"
} as const;

function FacadeWindows({ cols, rows }: { cols: number; rows: number }) {
  const cells = cols * rows;
  return (
    <div
      className="grid h-full w-full gap-[2px] p-[3px]"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`
      }}
    >
      {Array.from({ length: cells }, (_, i) => (
        <div key={i} className="min-h-0 min-w-0 rounded-[0.5px]" style={{ backgroundColor: COL.win }} />
      ))}
    </div>
  );
}

function Face(props: {
  w: number;
  h: number;
  transform: string;
  wall: string;
  cols: number;
  rows: number;
  /** undefined = сетка окон; иначе своё содержимое (в т.ч. пусто для сплошной заливки) */
  inside?: ReactNode;
}) {
  const { w, h, transform, wall, cols, rows, inside } = props;
  return (
    <div
      className="absolute overflow-hidden"
      style={{
        left: "50%",
        top: "50%",
        width: w,
        height: h,
        marginLeft: -w / 2,
        marginTop: -h / 2,
        backgroundColor: wall,
        transform,
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden"
      }}
    >
      {inside === undefined ? <FacadeWindows cols={cols} rows={rows} /> : inside}
    </div>
  );
}

/**
 * Параллелепипед в CSS 3D (6 граней), цвета ReMind.
 * Hover: вращение вокруг оси Y в настоящем 3D (perspective + preserve-3d).
 */
export function LogoMark({ size = 36, className }: Props) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const active = hover && !reduce;

  const h = size;
  const wPx = Math.round(h * 0.92);
  const dur = 1.15;

  const W = Math.max(16, Math.round(size * 0.36));
  const D = Math.max(14, Math.round(size * 0.3));
  const Ht = Math.max(30, Math.round(size * 0.82));
  const hW = W / 2;
  const hD = D / 2;
  const hH = Ht / 2;

  const gridCols = 3;
  const gridRows = Math.max(5, Math.min(8, Math.round(Ht / 7)));
  const sideCols = Math.max(2, gridCols - 1);

  const inset = Math.max(2, Math.round(size * 0.06));

  return (
    <div
      className={className}
      style={{ width: wPx, height: h }}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div
        className="flex h-full w-full items-center justify-center overflow-visible"
        style={{ perspective: Math.max(280, Math.round(size * 9)) }}
      >
        <motion.div
          className="relative"
          style={{
            width: W,
            height: Ht,
            transformStyle: "preserve-3d",
            transformOrigin: "center center"
          }}
          animate={{
            rotateX: -22,
            rotateY: active ? 360 : 0
          }}
          transition={active ? { duration: dur, repeat: Infinity, ease: "linear" } : { duration: 0 }}
        >
          <div
            className="absolute left-1/2 top-1/2"
            style={{
              width: 0,
              height: 0,
              transformStyle: "preserve-3d"
            }}
          >
            <Face
              w={W}
              h={Ht}
              wall={COL.wallF}
              cols={gridCols}
              rows={gridRows}
              transform={`rotateY(0deg) translateZ(${hD}px)`}
            />
            <Face
              w={W}
              h={Ht}
              wall={COL.wallB}
              cols={gridCols}
              rows={gridRows}
              transform={`rotateY(180deg) translateZ(${hD}px)`}
            />
            <Face
              w={D}
              h={Ht}
              wall={COL.wallR}
              cols={sideCols}
              rows={gridRows}
              transform={`rotateY(90deg) translateZ(${hW}px)`}
            />
            <Face
              w={D}
              h={Ht}
              wall={COL.wallL}
              cols={sideCols}
              rows={gridRows}
              transform={`rotateY(-90deg) translateZ(${hW}px)`}
            />
            <Face
              w={W}
              h={D}
              wall={COL.roof}
              cols={gridCols}
              rows={gridRows}
              transform={`rotateX(90deg) translateZ(${hH}px)`}
              inside={
                <div
                  className="h-full w-full"
                  style={{
                    backgroundColor: COL.roof,
                    boxShadow: `inset 0 0 0 ${inset}px ${COL.roofInset}`
                  }}
                />
              }
            />
            <Face
              w={W}
              h={D}
              wall={COL.base}
              cols={1}
              rows={1}
              transform={`rotateX(-90deg) translateZ(${hH}px)`}
              inside={null}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
