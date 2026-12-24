import { motion } from "framer-motion";
import { useTr } from "../i18n.jsx";
import { AtSign, BookSearch, Building2, Link2, Newspaper, Phone } from "lucide-react";

const ICONS = {
  check_link: Link2, check_payment_id: AtSign, check_phone: Phone,
  search_scam_library: BookSearch, search_news: Newspaper, find_official_contact: Building2,
};

/** Every tool an agent used, in order, with its reason and what came back. */
export default function TraceList({ t, steps, wide = false }) {
  const tr = useTr();
  return (
    <ol className={`grid gap-3 ${wide ? "lg:grid-cols-2" : ""}`}>
      {steps.map((step, index) => {
        const Icon = ICONS[step.tool] ?? BookSearch;
        return (
          <motion.li key={index} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}
            className={`flex gap-3 rounded-xl border border-line bg-raised px-3.5 py-3 text-left ${wide ? "lg:last:odd:col-span-2" : ""}`}>
            <Icon size={19} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <div className="min-w-0 flex-1 text-base leading-snug wrap-anywhere">
              <p><span className="font-semibold">{tr(step.label)}:</span> {step.target}</p>
              {step.reason && <p className="text-sm text-soft">{step.reason}</p>}
              <p className="mt-0.5 font-medium text-accent">{step.result}</p>
            </div>
            <span className="shrink-0 text-sm text-soft">{step.chosen_by === "ai" ? t.byAi : t.byPlan}</span>
          </motion.li>
        );
      })}
    </ol>
  );
}
