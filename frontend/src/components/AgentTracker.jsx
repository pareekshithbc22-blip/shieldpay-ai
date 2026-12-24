import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { AGENTS } from "../content.js";
import TraceList from "./TraceList.jsx";

/** Five connected steps. Each one changes only when the backend says that agent started or finished. */
export default function AgentTracker({ t, progress, steps }) {
  const still = useReducedMotion();
  return (
    <>
    <ol className="grid gap-0 md:grid-cols-5" aria-live="polite">
      {AGENTS.map(({ id, icon: Icon }, index) => {
        const { state = "waiting", note } = progress[id] ?? {};
        const done = state === "done";
        const running = state === "running";
        return (
          <li key={id} className="relative flex gap-4 pb-6 last:pb-0 md:flex-col md:items-center md:gap-3 md:pb-0 md:text-center">
            {index < AGENTS.length - 1 && (
              <span aria-hidden className="absolute left-6 top-12 h-[calc(100%-3rem)] w-0.5 overflow-hidden bg-line md:left-[calc(50%+1.75rem)] md:top-6 md:h-0.5 md:w-[calc(100%-3.5rem)]">
                <motion.span className="block size-full origin-top-left bg-action" initial={false} animate={{ opacity: done ? 1 : 0 }} transition={{ duration: 0.3 }} />
              </span>
            )}
            <span className={`relative grid size-12 shrink-0 place-items-center rounded-full border-2 transition-colors ${done ? "border-action bg-action text-on-action" : running ? "border-action text-accent" : "border-line text-soft"}`}>
              {running && !still && (
                <motion.span aria-hidden className="absolute -inset-0.5 rounded-full border-2 border-action"
                  animate={{ scale: [1, 1.45], opacity: [0.8, 0] }} transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }} />
              )}
              {done ? <Check size={22} strokeWidth={3} aria-hidden /> : <Icon size={22} aria-hidden />}
            </span>
            <span className="min-w-0 self-center">
              <span className={`block font-semibold leading-tight ${state === "waiting" ? "text-soft" : ""}`}>{t.agents[id][done ? 1 : 0]}</span>
              <span className="mt-1 block text-sm leading-snug text-soft">{done ? note : running ? `${t.checking}…` : t.waiting}</span>
            </span>
          </li>
        );
      })}
    </ol>
    {steps.length > 0 && <div className="mx-auto mt-8 max-w-2xl"><TraceList t={t} steps={steps} /></div>}
    </>
  );
}
