import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

const RADIUS = 84;
const LENGTH = 2 * Math.PI * RADIUS;

export default function RiskGauge({ score, color, label, unit }) {
  const still = useReducedMotion();
  const value = useMotionValue(still ? score : 0);
  const shown = useTransform(value, (v) => Math.round(v));
  const offset = useTransform(value, (v) => LENGTH * (1 - v / 100));

  useEffect(() => {
    if (still) {
      value.set(score);
      return undefined;
    }
    const controls = animate(value, score, { duration: 1.1, ease: [0.2, 0.8, 0.2, 1] });
    return () => controls.stop();
  }, [score, still, value]);

  return (
    <div role="img" aria-label={`${label}: ${score} ${unit}`} className="relative size-52 shrink-0 sm:size-56">
      <svg viewBox="0 0 200 200" className="size-full -rotate-90 overflow-visible" aria-hidden>
        <circle cx="100" cy="100" r={RADIUS} fill="none" stroke="var(--line)" strokeWidth="14" />
        <motion.circle cx="100" cy="100" r={RADIUS} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round"
          strokeDasharray={LENGTH} style={{ strokeDashoffset: offset, filter: `drop-shadow(0 0 10px ${color})` }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden>
        <motion.span className="text-6xl font-bold leading-none tabular-nums" style={{ color }}>{shown}</motion.span>
        <span className="mt-1.5 text-sm font-medium leading-tight">{label}</span>
        <span className="text-sm leading-tight text-soft">{unit}</span>
      </div>
    </div>
  );
}
