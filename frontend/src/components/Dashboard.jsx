import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Bot, Calculator, GraduationCap, LifeBuoy, PhoneCall, QrCode, ShieldCheck } from "lucide-react";
import { getScams, getStats } from "../api.js";
import { DEMOS, VERDICTS } from "../content.js";
import { GUIDES, HABITS } from "../guides.js";
import { savedValue, useLanguage } from "../i18n.jsx";
import { CountUp } from "./Extras.jsx";
import FraudChart from "./FraudChart.jsx";
import Questions from "./Questions.jsx";
import Shield3D from "./Shield3D.jsx";
import WeekChart from "./WeekChart.jsx";
import VoiceButton from "./VoiceButton.jsx";

const TOOLS = [
  ["call", PhoneCall, "On a call now"], ["qr", QrCode, "Scan QR"], ["ask", Bot, "Ask AI"],
  ["returns", Calculator, "Profit check"], ["practice", GraduationCap, "Practise"], ["rescue", LifeBuoy, "I already paid"],
];
const RESULTS = [["HIGH_RISK_SCAM", "High risk", "var(--danger)"], ["SUSPICIOUS", "Suspicious", "var(--warn-bar)"], ["SAFE", "No scam signs", "var(--bar)"]];

/** Share of each result among all checks, as one ring. */
function ResultRing({ stats }) {
  const { tr } = useLanguage();
  const total = stats?.total_scans ?? 0;
  const length = 2 * Math.PI * 70;
  let before = 0;
  return (
    <section aria-labelledby="results" className="glass flex flex-col rounded-3xl p-6">
      <h2 id="results" className="text-xl font-bold">{tr("Your protection")}</h2>
      <div className="flex flex-1 flex-wrap items-center justify-center gap-x-8 gap-y-4 xl:flex-col xl:justify-evenly">
        <div className="relative size-48 shrink-0">
          <svg viewBox="0 0 180 180" className="size-full -rotate-90" aria-hidden>
            <circle cx="90" cy="90" r="70" fill="none" stroke="var(--raised)" strokeWidth="20" />
            {total > 0 && RESULTS.map(([id, , color]) => {
              const part = (stats.by_verdict[id] / total) * length;
              const offset = before;
              before += part;
              return part > 0 && <motion.circle key={id} cx="90" cy="90" r="70" fill="none" stroke={color} strokeWidth="20" strokeDashoffset={-offset} initial={{ strokeDasharray: `0 ${length}` }} animate={{ strokeDasharray: `${Math.max(0, part - 3)} ${length}` }} transition={{ duration: 0.9, ease: "easeOut" }} />;
            })}
          </svg>
          <p className="absolute inset-0 flex flex-col items-center justify-center text-center"><strong className="display text-4xl leading-none"><CountUp value={total} /></strong><span className="mt-1 text-soft">{tr("checks")}</span></p>
        </div>
        <ul className="grid min-w-44 gap-2 xl:w-full">{RESULTS.map(([id, name, color]) => <li key={id} className="flex items-center gap-3"><i className="size-3 rounded-full" style={{ background: color }} />{tr(name)}<strong className="ml-auto tabular-nums">{stats?.by_verdict[id] ?? "…"}</strong></li>)}</ul>
      </div>
    </section>
  );
}

export default function Dashboard({ onCheck }) {
  const { tr, ui, language } = useLanguage();
  const [text, setText] = useState("");
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);
  const now = new Date();
  const guide = GUIDES[Math.floor(now.getTime() / 86_400_000) % GUIDES.length];
  const habits = savedValue("shieldpay-habits", []).length;
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    getStats().then(setStats).catch(() => undefined);
    getScams({ source: "scan", page_size: 5 }).then((page) => setRecent(page.items)).catch(() => undefined);
  }, []);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="mesh relative rounded-3xl p-5 sm:p-8">
          <Shield3D compact className="absolute right-4 top-1 hidden size-40 lg:block" />
          <div className="lg:min-h-28 lg:pr-44"><p className="font-medium">{tr(greeting)}</p>
          <h1 className="text-3xl leading-[1.12] sm:text-[2.4rem]">{tr("Got a message you do not trust?")}</h1></div>
          <form onSubmit={(event) => { event.preventDefault(); if (text.trim()) onCheck({ text, run: true }); }} className="mt-6 rounded-2xl border border-white/60 bg-panel/85 p-2 shadow-[0_1.5rem_3rem_-1.75rem_rgb(7_58_42/0.4)] backdrop-blur-xl">
            <label htmlFor="quick" className="sr-only">{ui.messageLabel}</label>
            <textarea id="quick" rows={4} maxLength={8000} value={text} onChange={(event) => setText(event.target.value)} placeholder={ui.messagePlaceholder} className="w-full resize-none bg-transparent px-3 py-2 text-lg" />
            <div className="flex items-center justify-between gap-2">
              <VoiceButton label={ui.speak} language={language} onText={(words) => setText((old) => `${old} ${words}`.trim())} />
              <button type="submit" disabled={!text.trim()} className="btn btn-main ml-auto"><ShieldCheck size={20} aria-hidden /> {ui.check}</button>
            </div>
          </form>
          <p className="mt-4 flex flex-wrap gap-x-6">
            {DEMOS.map((demo) => <button key={demo.id} type="button" onClick={() => onCheck({ text: demo.message, entity: demo.entity, run: true })} className="flex min-h-11 items-center gap-1 font-semibold underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{ui.demos[demo.id]}</button>)}
          </p>
        </section>
        <ResultRing stats={stats} />
      </div>

      <nav aria-label={tr("Tools")} className="glass grid grid-cols-3 overflow-hidden rounded-2xl md:grid-cols-6">
        {TOOLS.map(([id, Icon, name]) => (
          <a key={id} href={`#${id}`} className={`group flex min-h-24 flex-col items-center justify-center gap-2 px-2 text-center font-semibold leading-tight transition-colors hover:bg-mint ${id === "rescue" ? "text-danger hover:bg-rose" : ""}`}>
            <Icon size={24} strokeWidth={1.9} className="transition-transform group-hover:-translate-y-0.5" aria-hidden /> {tr(name)}
          </a>
        ))}
      </nav>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="india" className="glass rounded-3xl p-6"><h2 id="india" className="mb-4 text-xl font-bold">{tr("Online fraud in India")}</h2><FraudChart compact /></section>
        {stats && <WeekChart days={stats.last_days} />}
      </div>

      <section aria-labelledby="recent" className="glass rounded-3xl p-6">
        <div className="flex items-center justify-between gap-3"><h2 id="recent" className="text-xl font-bold">{tr("Recent checks")}</h2><a href="#mine" className="flex min-h-11 items-center gap-1 font-semibold text-accent">{tr("See all")} <ArrowUpRight size={18} aria-hidden /></a></div>
        <ul className="divide-y divide-line">
          {recent?.map((record) => {
            const color = VERDICTS[record.verdict].color;
            return (
              <li key={record.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-3.5 md:grid-cols-[11rem_minmax(0,1fr)_9rem_6rem]">
                <span className="font-semibold">{tr(record.category)}</span>
                <span className="truncate text-soft max-md:order-last max-md:col-span-2">{record.message}</span>
                <span className="hidden h-2 overflow-hidden rounded-full bg-raised md:block" aria-hidden><motion.i className="block h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${record.risk_score}%` }} transition={{ duration: 0.7 }} /></span>
                <span className="text-right font-bold tabular-nums" style={{ color }}><span className="sr-only">{tr("Risk")} </span>{record.risk_score}/100</span>
              </li>
            );
          })}
        </ul>
        {recent?.length === 0 && <p className="mt-1 leading-snug text-soft">{tr("Nothing yet. Checks you run are listed here with personal details removed.")}</p>}
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        <Questions />
        <div className="grid gap-5">
          <a href={`#guides/${guide.id}`} className="mesh group rounded-3xl p-6">
            <p className="flex items-center justify-between font-semibold">{tr("Scam to know today")} <ArrowUpRight size={22} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></p>
            <h2 className="display mt-5 text-3xl leading-tight">{tr(guide.name)}</h2>
            <p className="mt-1.5 text-lg leading-snug">{tr(guide.hook)}</p>
          </a>
          <a href="#score" className="glass group rounded-3xl p-6">
            <p className="flex items-center justify-between text-xl font-bold">{tr("Your safety score")} <span className="tabular-nums">{habits * 10}/100</span></p>
            <span className="mt-4 block h-3 overflow-hidden rounded-full bg-raised" aria-hidden><motion.i className="block h-full rounded-full bg-bar" initial={{ width: 0 }} animate={{ width: `${habits * 10}%` }} transition={{ duration: 0.8 }} /></span>
            <p className="mt-3 leading-snug text-soft">{habits === HABITS.length ? tr("All ten habits done. Help a family member next.") : tr("{done} of {total} habits done. See what to fix.", { done: habits, total: HABITS.length })}</p>
          </a>
        </div>
      </div>
    </div>
  );
}
