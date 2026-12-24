import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/** Lays a panel back in 3D and stands it up as it scrolls into view. It also leans a little towards the mouse. */
export default function Tilt({ children, className = "" }) {
  const box = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "center 62%"] });
  const spring = { stiffness: 140, damping: 22 };
  const lean = useSpring(0, spring);
  const nod = useSpring(0, spring);
  const rise = useTransform(scrollYProgress, [0, 1], [26, 0]);
  const rotateX = useTransform(() => rise.get() + nod.get());
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  if (still) return <div className={className}>{children}</div>;
  return (
    <div ref={box} style={{ perspective: 1400 }} className={className}
      onPointerMove={(event) => {
        const area = event.currentTarget.getBoundingClientRect();
        lean.set(((event.clientX - area.left) / area.width - 0.5) * 7);
        nod.set(((event.clientY - area.top) / area.height - 0.5) * -5);
      }}
      onPointerLeave={() => { lean.set(0); nod.set(0); }}>
      <motion.div className="h-full" style={{ rotateX, rotateY: lean, scale, transformStyle: "preserve-3d" }}>{children}</motion.div>
    </div>
  );
}
