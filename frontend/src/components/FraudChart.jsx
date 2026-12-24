import { useState } from "react";
import { motion } from "framer-motion";
import { useTr } from "../i18n.jsx";
import { LOSS_SOURCE, SAVED, SAVED_SOURCE, YEARS } from "../official.js";

const lakh = (value) => (value / 100_000).toFixed(1);

/** Money or complaints reported each year, from the Ministry of Home Affairs. */
export default function FraudChart({ compact = false }) {
  const tr = useTr();
  const [view, setView] = useState("crore");
  const [active, setActive] = useState(YEARS.length - 1);
  const most = Math.max(...YEARS.map((row) => row[view]));
  const row = YEARS[active];
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p aria-live="polite">
          <span className="block text-soft">{tr(view === "crore" ? "Money reported lost in {year}" : "Complaints in {year}", { year: row.year })}</span>
          <strong className={`display block leading-tight tabular-nums ${compact ? "text-3xl" : "text-4xl sm:text-5xl"}`}>{view === "crore" ? `₹${row.crore.toLocaleString("en-IN")} ${tr("crore")}` : `${lakh(row.complaints)} ${tr("lakh")}`}</strong>
        </p>
        <div className="flex rounded-lg border border-line bg-raised p-1">
          {[["crore", "Money lost"], ["complaints", "Complaints"]].map(([id, name]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="relative min-h-9 rounded-md px-3.5 font-semibold text-soft aria-pressed:text-on-brand">
              {view === id && <motion.span layoutId={`view${compact}`} className="absolute inset-0 rounded-md bg-brand" transition={{ duration: 0.2 }} />}<span className="relative">{tr(name)}</span>
            </button>
          ))}
        </div>
      </div>
      <ol className={`mt-6 grid grid-cols-5 items-end gap-2 border-b border-line sm:gap-5 ${compact ? "h-44" : "h-64 sm:h-72"}`}>
        {YEARS.map((item, index) => (
          <li key={item.year} className="h-full">
            <button type="button" onClick={() => setActive(index)} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} aria-label={`${item.year}: ₹${item.crore} crore, ${item.complaints} ${tr("complaints")}`} className="flex size-full flex-col justify-end">
              <span aria-hidden className="mb-1.5 text-center text-sm font-semibold tabular-nums sm:text-base">{view === "crore" ? item.crore.toLocaleString("en-IN") : lakh(item.complaints)}</span>
              <motion.span aria-hidden initial={{ height: 0 }} whileInView={{ height: `${Math.max(1.5, (item[view] / most) * 80)}%` }} viewport={{ once: true }} animate={{ height: `${Math.max(1.5, (item[view] / most) * 80)}%` }} transition={{ duration: 0.7, delay: index * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
                className={`block w-full rounded-t-lg transition-colors duration-200 ${index === active ? "bg-bar" : "bg-bar-soft"}`} />
            </button>
          </li>
        ))}
      </ol>
      <ol aria-hidden className="mt-2 grid grid-cols-5 gap-2 text-center font-medium sm:gap-5">{YEARS.map(({ year }) => <li key={year}>{year}</li>)}</ol>
      <p className="mt-4 text-sm leading-snug text-soft">
        {tr("Source")}: <a href={LOSS_SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{tr("Ministry of Home Affairs, reply in the Rajya Sabha, 11 February 2026")}</a>. {tr("Values are as reported by citizens and can be revised.")}
        {compact && <> {tr("Saved through the 1930 system by 30 June 2026")}: <a href={SAVED_SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">₹{SAVED.crore.toLocaleString("en-IN")} {tr("crore")}</a>.</>}
      </p>
    </div>
  );
}
