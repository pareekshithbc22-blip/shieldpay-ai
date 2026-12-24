import { useReducedMotion, motion } from "framer-motion";

/** The fine woven line pattern printed on banknotes, drawn from overlapping waves around a circle. */
function wave(radius, depth, petals, shift) {
  const points = [];
  for (let i = 0; i <= 720; i += 1) {
    const angle = (i / 720) * Math.PI * 2;
    const r = radius + depth * Math.sin(petals * angle + shift);
    points.push(`${(r * Math.cos(angle)).toFixed(1)} ${(r * Math.sin(angle)).toFixed(1)}`);
  }
  return `M${points.join("L")}Z`;
}
const ring = (radius, depth, petals, lines) => Array.from({ length: lines }, (_, i) => wave(radius, depth, petals, (i / lines) * Math.PI * 2));
const RINGS = [
  { paths: ring(152, 40, 12, 10), color: "var(--sun)", opacity: 0.5, turn: 160 },
  { paths: ring(92, 26, 9, 8), color: "var(--gold)", opacity: 0.6, turn: -120 },
  { paths: ring(44, 16, 7, 6), color: "var(--sun)", opacity: 0.55, turn: 90 },
];

export default function Guilloche({ className = "" }) {
  const still = useReducedMotion();
  return (
    <svg viewBox="-200 -200 400 400" fill="none" aria-hidden className={`pointer-events-none ${className}`}>
      {RINGS.map(({ paths, color, opacity, turn }) => (
        <g key={turn} className="turn" style={{ animationDuration: `${Math.abs(turn)}s`, animationDirection: turn < 0 ? "reverse" : "normal" }} stroke={color} strokeWidth="0.55" opacity={opacity}>
          {paths.map((d, i) => <motion.path key={i} d={d} initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, delay: i * 0.06, ease: "easeInOut" }} />)}
        </g>
      ))}
    </svg>
  );
}
