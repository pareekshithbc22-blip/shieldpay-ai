import { useState } from "react";
import { motion } from "framer-motion";
import { useTr } from "../i18n.jsx";

const TIMES = { day: 365, week: 52, month: 12, year: 1 };
const LIMIT = 1e14;

function rupees(value, tr) {
  if (value >= LIMIT) return tr("more than ₹1 crore crore");
  if (value >= 1e7) return `₹${(value / 1e7).toLocaleString("en-IN", { maximumFractionDigits: 2 })} ${tr("crore")}`;
  if (value >= 1e5) return `₹${(value / 1e5).toLocaleString("en-IN", { maximumFractionDigits: 2 })} ${tr("lakh")}`;
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export default function ReturnsPage({ onAsk }) {
  const tr = useTr();
  const [rate, setRate] = useState("30");
  const [every, setEvery] = useState("week");
  const [amount, setAmount] = useState("10000");
  const [bank, setBank] = useState("7");
  const number = (text) => Math.min(1e9, Math.max(0, Number.parseFloat(text) || 0));
  const start = number(amount);
  const growth = Math.min(LIMIT, (1 + number(rate) / 100) ** TIMES[every]);
  const yearly = (growth - 1) * 100;
  const promised = Math.min(LIMIT, start * growth);
  const deposit = start * (1 + number(bank) / 100);
  const level = yearly > 40 ? "danger" : yearly > number(bank) + 5 ? "warn" : "safe";
  const words = {
    danger: ["Not believable", "No honest investment can promise this. Anyone who guarantees it is lying to you."],
    warn: ["High. Expect real risk", "Returns like this are possible in some years but can never be guaranteed. You could also lose money."],
    safe: ["Within a normal range", "The number is ordinary. Still check that the company is registered with SEBI or RBI before you pay."],
  }[level];
  const chips = [["1", "day"], ["30", "week"], ["10", "month"], ["100", "year"]];

  return (
    <div>
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("Is that profit possible?")}</h1>
      <p className="mt-2 max-w-2xl text-lg text-soft">{tr("Enter what they promised. See what it would really mean after one year.")}</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <form onSubmit={(event) => event.preventDefault()} className="glass grid gap-5 rounded-2xl p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-3">
            <label className="grid content-end gap-1.5 font-semibold">{tr("Promised profit, in %")}<input inputMode="decimal" value={rate} maxLength={8} onChange={(event) => setRate(event.target.value.replace(/[^\d.]/g, ""))} className="field min-h-12 text-xl font-bold" /></label>
            <label className="grid content-end gap-1.5 font-semibold">{tr("Every")}<select value={every} onChange={(event) => setEvery(event.target.value)} className="field min-h-12 text-xl font-bold">{Object.keys(TIMES).map((id) => <option key={id} value={id}>{tr(id)}</option>)}</select></label>
          </div>
          <div className="flex flex-wrap gap-2">{chips.map(([value, unit]) => <button key={unit} type="button" onClick={() => { setRate(value); setEvery(unit); }} className="min-h-11 rounded-full bg-sky px-4 font-medium">{value}% / {tr(unit)}</button>)}</div>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid content-end gap-1.5 font-semibold">{tr("Amount they want, in ₹")}<input inputMode="numeric" value={amount} maxLength={10} onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))} className="field min-h-12" /></label>
            <label className="grid content-end gap-1.5 font-semibold">{tr("Bank deposit rate, in % a year")}<input inputMode="decimal" value={bank} maxLength={5} onChange={(event) => setBank(event.target.value.replace(/[^\d.]/g, ""))} className="field min-h-12" /></label>
          </div>
          <p className="text-sm leading-snug text-soft">{tr("Assumes the profit is added and earns again each time. The deposit rate is an example. Enter your own bank’s rate.")}</p>
        </form>
        <section aria-live="polite" className={`rounded-3xl p-6 sm:p-8 ${{ danger: "bg-rose", warn: "bg-sunny", safe: "bg-mint" }[level]}`}>
          <p className="font-semibold">{tr("{amount} would become", { amount: rupees(start, tr) })}</p>
          <motion.p key={promised} initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 16 }} className="display origin-left text-4xl leading-tight wrap-anywhere sm:text-5xl" style={{ color: `var(--${level})` }}>{rupees(promised, tr)}</motion.p>
          <p className="mt-1 text-lg">{tr("after one year. A bank deposit would give {value}.", { value: rupees(deposit, tr) })}</p>
          <h2 className="mt-6 text-2xl font-bold">{tr(words[0])}</h2>
          <p className="mt-1 text-lg leading-snug">{tr(words[1])}</p>
          <button type="button" onClick={() => onAsk(tr("Someone promised me {rate}% profit every {unit}. How can I check if they are registered?", { rate, unit: tr(every) }))} className="btn mt-6 bg-brand text-on-brand">{tr("Ask AI how to verify them")}</button>
        </section>
      </div>
    </div>
  );
}
