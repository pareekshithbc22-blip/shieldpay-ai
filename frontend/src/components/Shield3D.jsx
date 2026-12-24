import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "../i18n.jsx";

const REQUESTS = [
  { payee: "CBI Verification Cell", amount: "₹2,80,000", held: true, verdict: "Held" },
  { payee: "Electricity Board", amount: "₹940", held: false, verdict: "No scam signs" },
  { payee: "VIP Stock Group", amount: "₹25,000", held: true, verdict: "Held" },
];

/** The 3D scene. The 3D library loads only here, so phones never download it. */
export default function Shield3D({ compact = false, playing = true, className = "" }) {
  const { tr } = useLanguage();
  const still = useReducedMotion();
  const canvas = useRef(null);
  const scene = useRef(null);
  const visible = useRef(true);
  const wanted = useRef(playing);
  const [state, setState] = useState("loading");
  const words = REQUESTS.map((item) => `${tr(item.payee)}|${tr(item.verdict)}`).join("~");

  useEffect(() => {
    let gone = false;
    const element = canvas.current;
    const update = () => scene.current?.run(visible.current && wanted.current && !document.hidden);
    const seen = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; update(); });
    const move = (event) => scene.current?.point((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    const roll = () => scene.current?.scroll(Math.min(1, window.scrollY / 900));
    (async () => {
      try {
        const { createShieldScene, FONT } = await import("../three/shieldScene.js");
        // The cards are drawn once, so every letter on them must be ready first.
        await document.fonts.load(`700 40px ${FONT}`, `₹0123456789,${words}`);
        if (gone) return;
        const style = getComputedStyle(document.documentElement);
        const texts = words.split("~").map((pair) => pair.split("|"));
        scene.current = createShieldScene(element, {
          compact, still: Boolean(still),
          colors: { brand: style.getPropertyValue("--shield").trim(), bar: style.getPropertyValue("--bar").trim() },
          requests: REQUESTS.map((item, i) => ({ ...item, payee: texts[i][0], verdict: texts[i][1] })),
        });
        setState("ready");
        update();
      } catch {
        // No WebGL on this device: the flat shield is shown instead.
        if (!gone) setState("failed");
      }
    })();
    seen.observe(element);
    window.addEventListener("pointermove", move, { passive: true });
    if (!compact) window.addEventListener("scroll", roll, { passive: true });
    document.addEventListener("visibilitychange", update);
    return () => {
      gone = true;
      seen.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", roll);
      document.removeEventListener("visibilitychange", update);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [compact, still, words]);

  useEffect(() => {
    wanted.current = playing;
    scene.current?.run(playing && visible.current && !document.hidden);
  }, [playing]);

  return (
    <div className={className}>
      <div className="relative size-full">
      {/* A canvas can hold only one scene in its life, so a new language gets a new canvas. */}
      <canvas key={words} ref={canvas} aria-hidden className={`absolute inset-0 size-full transition-opacity duration-700 ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
      {state === "failed" && <img src="/shield.svg" alt="" className="absolute inset-0 m-auto size-1/2" />}
      {!compact && <p className="sr-only">{tr("Animation: scam payment requests hit a shield and are held. A normal bill passes through.")}</p>}
      </div>
    </div>
  );
}
