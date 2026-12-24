import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { HABITS } from "../guides.js";
import { savedValue, saveValue, useTr } from "../i18n.jsx";
import RiskGauge from "./RiskGauge.jsx";

export default function ScorePage() {
  const tr = useTr();
  const [done, setDone] = useState(() => savedValue("shieldpay-habits", []).filter((id) => HABITS.some((habit) => habit.id === id)));
  const score = Math.round((done.length / HABITS.length) * 100);
  const color = score >= 80 ? "var(--safe)" : score >= 50 ? "var(--warn)" : "var(--danger)";
  const next = HABITS.filter(({ id }) => !done.includes(id));

  function flip(id) {
    const list = done.includes(id) ? done.filter((item) => item !== id) : [...done, id];
    setDone(list);
    saveValue("shieldpay-habits", list);
  }

  return (
    <div>
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("Your safety score")}</h1>
      <p className="mt-2 max-w-2xl text-lg text-soft">{tr("Tick what you already do. Your answers stay in this browser.")}</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ul className="grid gap-2.5">
          {HABITS.map(({ id, text }) => {
            const on = done.includes(id);
            return (
              <li key={id}><label className={`flex min-h-16 cursor-pointer items-center gap-4 rounded-xl border p-4 text-lg font-medium leading-snug transition-colors has-focus-visible:outline-3 has-focus-visible:outline-accent ${on ? "border-transparent bg-mint" : "border-line bg-panel"}`}>
                <input type="checkbox" checked={on} onChange={() => flip(id)} className="sr-only" />
                <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${on ? "border-safe bg-safe text-page" : "border-soft"}`}>{on && <Check size={20} strokeWidth={3.5} />}</span> {tr(text)}
              </label></li>
            );
          })}
        </ul>
        <div className="glass flex flex-col rounded-3xl p-6">
          <div className="flex justify-center"><RiskGauge key={score} score={score} color={color} label={tr("Safety score")} unit={tr("out of 100")} /></div>
          <h2 className="mt-4 text-xl font-bold">{tr(next.length ? "Do these next" : "All ten done")}</h2>
          {next.length === 0 && <p className="mt-1 leading-snug text-soft">{tr("Help someone in your family do the same.")}</p>}
          <ol className="mt-3 grid flex-1 gap-3">{next.slice(0, 3).map(({ id, fix }) => <motion.li layout key={id} className="content-center rounded-xl bg-sky p-4 text-lg leading-snug">{tr(fix)}</motion.li>)}</ol>
        </div>
      </div>
    </div>
  );
}
