import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, PhoneOff, RotateCcw } from "lucide-react";
import { useTr } from "../i18n.jsx";

const SIGNS = [
  { id: "arrest", text: "They say I or my family will be arrested", strong: true, why: "Police do not arrest people by phone or video call." },
  { id: "secret", text: "They told me not to hang up or tell anyone", strong: true, why: "Keeping you alone on the line is how they stop you from checking." },
  { id: "transfer", text: "They want me to move money to “verify” or “protect” it", strong: true, why: "No bank or agency checks your money by having you transfer it." },
  { id: "otp", text: "They asked for an OTP, PIN, CVV or password", strong: true, why: "Nobody genuine needs these. An OTP lets them into your account." },
  { id: "screen", text: "They want me to install an app or share my screen", strong: true, why: "They would see everything you type, including your PIN." },
  { id: "receive", text: "They say I must scan a QR or enter a PIN to receive money", strong: true, why: "That always sends money out. It never brings money in." },
  { id: "hurry", text: "They keep saying it must be done right now", strong: false, why: "Hurry is a tactic. A genuine office lets you call back." },
  { id: "official", text: "They say they are from a bank or government office", strong: false, why: "Banks must use numbers starting with 1600 for service calls. Even then, call back yourself." },
];
const NUMBERS = [
  ["1600…", "Service calls from banks, financial firms and government offices.", "bg-mint"],
  ["140…", "Promotional calls. They should not ask about your account.", "bg-sunny"],
  ["Mobile number", "Banks must use the 1600 series for service calls. Do not trust a “bank officer” on a mobile number.", "bg-peach"],
  ["+ other country", "Indian police, courts and banks do not call you from foreign numbers.", "bg-rose"],
];
const LINE = "I will not continue on this call. I will contact the office myself using its official number.";

export default function CallPage() {
  const tr = useTr();
  const [picked, setPicked] = useState([]);
  const [copied, setCopied] = useState(false);
  const chosen = SIGNS.filter((sign) => picked.includes(sign.id));
  const stop = chosen.some((sign) => sign.strong) || chosen.length >= 2;
  const color = stop ? "var(--danger)" : chosen.length ? "var(--warn)" : "var(--line)";

  return (
    <div>
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("What is the caller saying?")}</h1>
      <p className="mt-2 max-w-xl text-lg text-soft">{tr("Tap everything that is true. You can do this while they are still talking.")}</p>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">{tr("Things the caller has said")}</legend>
          {SIGNS.map((sign) => {
            const on = picked.includes(sign.id);
            return (
              <label key={sign.id} className={`flex min-h-20 cursor-pointer items-center gap-3.5 rounded-xl border-2 p-4 text-lg font-medium leading-snug transition-colors has-focus-visible:outline-3 has-focus-visible:outline-accent ${on ? "border-danger bg-danger/15" : "border-line bg-raised hover:border-accent"}`}>
                <input type="checkbox" checked={on} onChange={() => setPicked(on ? picked.filter((id) => id !== sign.id) : [...picked, sign.id])} className="sr-only" />
                <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-md border-2 ${on ? "border-danger bg-danger text-[#2a0511]" : "border-line"}`}>{on && <Check size={19} strokeWidth={3.5} />}</span>
                {tr(sign.text)}
              </label>
            );
          })}
        </fieldset>

        <section aria-live="assertive" className="order-first rounded-2xl border-2 p-5 transition-colors sm:p-6 lg:sticky lg:top-24 lg:order-none" style={{ borderColor: color, background: `color-mix(in srgb, ${color} 14%, var(--panel))` }}>
          {chosen.length === 0 && <p className="text-lg leading-snug">{tr("Your answer appears here. If you feel frightened, you can hang up at any time. Nothing bad happens because you ended a call.")}</p>}
          {chosen.length > 0 && (
            <>
              <motion.h2 key={String(stop)} initial={{ scale: 0.92 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 16 }} className="display flex items-center gap-3 text-4xl leading-none" style={{ color }}>
                <PhoneOff size={34} className="shrink-0" aria-hidden /> {tr(stop ? "Hang up now" : "Be careful")}
              </motion.h2>
              <p className="mt-3 text-lg font-medium leading-snug">{tr(stop ? "This is how scam calls work. End the call and block the number." : "Not proof of a scam yet. End the call and ring the office on its official number.")}</p>
              <ul className="mt-4 grid gap-2.5 leading-snug">
                <AnimatePresence initial={false}>{chosen.map((sign) => <motion.li key={sign.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>{tr(sign.why)}</motion.li>)}</AnimatePresence>
              </ul>
              <div className="mt-5 border-t border-line pt-4">
                <p className="font-semibold">{tr("Say this, then end the call")}</p>
                <p className="mt-1 text-lg leading-snug">“{tr(LINE)}”</p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button type="button" onClick={() => navigator.clipboard?.writeText(tr(LINE)).then(() => setCopied(true), () => undefined)} className="btn btn-plain">{copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />} {tr(copied ? "Copied" : "Copy")}</button>
                  <a href="#rescue" className="btn btn-plain">{tr("I already gave something")}</a>
                  <button type="button" onClick={() => { setPicked([]); setCopied(false); }} className="btn btn-plain"><RotateCcw size={18} aria-hidden /> {tr("Start again")}</button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
      <h2 className="mb-3 mt-10 text-2xl font-bold">{tr("What the caller’s number tells you")}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {NUMBERS.map(([number, text, tint]) => <li key={number} className={`rounded-2xl p-5 ${tint}`}><strong className="display block text-3xl leading-tight">{tr(number)}</strong><span className="mt-2 block leading-snug">{tr(text)}</span></li>)}
      </ul>
      <p className="mt-3 text-soft">{tr("A number shown on your phone can be faked. Use it as a hint, never as proof.")}</p>
    </div>
  );
}
