import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, CircleAlert, CircleCheck, ExternalLink, Info, OctagonAlert } from "lucide-react";
import { AGENTS, UI } from "../content.js";
import { useLanguage } from "../i18n.jsx";

const SIGNALS = {
  red: { icon: OctagonAlert, color: "text-danger", label: "Red flag" },
  amber: { icon: CircleAlert, color: "text-warn", label: "Caution" },
  green: { icon: CircleCheck, color: "text-safe", label: "Good sign" },
  info: { icon: Info, color: "text-soft", label: "Note" },
};

/** Only fixed sentences are translated. Text quoted from the message is left as it was written. */
function useCardText() {
  const { language, tr } = useLanguage();
  return (card) => {
    if (card.source !== "Built-in rules" || UI[language]) return [card.title, card.detail];
    const [, quote, rest] = card.detail.match(/^(“.*?”\. )?(.*)$/s);
    return [tr(card.title), `${quote ?? ""}${tr(rest)}`];
  };
}

/** Findings with their colour, detail and source, in two even columns on wide screens. Also used by the QR page. */
export function SignalList({ cards }) {
  const cardText = useCardText();
  return (
    <ul className="-mt-px grid overflow-hidden lg:grid-cols-2 lg:gap-x-10">
      {cards.map((card, index) => {
        const { icon: Mark, color, label } = SIGNALS[card.signal];
        const [title, detail] = cardText(card);
        return (
          <li key={index} className="flex gap-3 border-t border-line py-4 lg:last:odd:col-span-2">
            <Mark size={20} className={`mt-0.5 shrink-0 ${color}`} role="img" aria-label={label} />
            <div className="min-w-0 wrap-anywhere">
              <p className="font-semibold leading-snug">
                {card.url ? (
                  <a href={card.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-4 hover:decoration-accent">
                    {title} <ExternalLink size={14} className="inline" aria-label="opens in a new tab" />
                  </a>
                ) : title}
              </p>
              <p className="mt-0.5 leading-snug text-soft">{detail}</p>
              <p className="mt-1 text-sm text-soft">Source: {card.source}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function AgentCard({ agent, cards, t, startOpen }) {
  const [open, setOpen] = useState(startOpen);
  const Icon = agent.icon;
  const warnings = cards.filter((card) => card.signal === "red" || card.signal === "amber").length;
  return (
    <div className="glass overflow-hidden rounded-xl">
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left -outline-offset-3">
          <Icon size={22} className="shrink-0 text-soft" aria-hidden />
          <span className="flex-1 text-lg font-semibold leading-tight">{t.agents[agent.id][1]}</span>
          <span className={`text-sm font-medium ${warnings ? "text-warn" : "text-soft"}`}>
            {warnings ? `${warnings} ${t.signs[warnings === 1 ? 0 : 1]}` : t.noSigns}
          </span>
          <ChevronDown size={20} className={`shrink-0 text-soft transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <div className="border-t border-line px-4"><SignalList cards={cards} /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function EvidenceSection({ t, result }) {
  const groups = AGENTS.map((agent) => ({ agent, cards: result.evidence_cards.filter((card) => card.agent === agent.id) })).filter((group) => group.cards.length);
  return (
    <section aria-labelledby="evidence-title">
      <h2 id="evidence-title" className="mb-3 text-2xl font-semibold">{t.evidence}</h2>
      <div className="grid gap-3">
        {groups.map(({ agent, cards }) => (
          <AgentCard key={agent.id} agent={agent} cards={cards} t={t} startOpen={agent.id === "red_flag" && result.verdict !== "SAFE"} />
        ))}
      </div>
      {result.search_suggestions_html && (
        <iframe title="Google Search suggestions" sandbox="allow-popups allow-popups-to-escape-sandbox" className="mt-3 h-16 w-full rounded-xl"
          srcDoc={`<base target="_blank">${result.search_suggestions_html}`} />
      )}
    </section>
  );
}
