import { motion } from "framer-motion";
import { useLanguage } from "../i18n.jsx";

export default function WeekChart({ days }) {
  const { tr, language } = useLanguage();
  const most = Math.max(1, ...days.map((day) => day.total));
  const total = days.reduce((sum, day) => sum + day.total, 0);
  return (
    <section aria-labelledby="week" className="glass flex flex-col rounded-2xl p-6">
      <h2 id="week" className="text-xl font-bold">{tr("Checks in the last 7 days")}</h2>
      <ul className="mt-1 flex gap-4 text-sm text-soft" aria-hidden>
        <li className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-danger" />{tr("High risk")}</li><li className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-bar" />{tr("Other results")}</li>
      </ul>
      <ol className="mt-4 grid min-h-44 flex-1 grid-cols-7 items-end gap-2 border-b border-line">
        {days.map((day, index) => {
          const name = new Date(`${day.day}T12:00:00`).toLocaleDateString(`${language}-IN`, { weekday: "short" });
          const other = day.total - day.high_risk;
          return (
            <li key={day.day} className="flex h-full flex-col items-center justify-end gap-1">
              <span className="sr-only">{name}: {day.total}, {tr("High risk")} {day.high_risk}</span>
              {day.total > 0 && <span aria-hidden className="text-sm font-semibold tabular-nums">{day.total}</span>}
              <motion.span aria-hidden initial={{ height: 0 }} animate={{ height: `${(day.total / most) * 72}%` }} transition={{ duration: 0.6, delay: index * 0.05, ease: "easeOut" }} className="flex w-full max-w-9 flex-col gap-0.5 overflow-hidden rounded-t-md">
                {other > 0 && <i className="bg-bar" style={{ flex: other }} />}{day.high_risk > 0 && <i className="bg-danger" style={{ flex: day.high_risk }} />}
              </motion.span>
              <span aria-hidden className="text-sm text-soft">{name}</span>
            </li>
          );
        })}
      </ol>
      {total === 0 && <p className="mt-3 leading-snug text-soft">{tr("Your checks will appear here.")}</p>}
    </section>
  );
}
