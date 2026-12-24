import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, LoaderCircle, Lock, Pause, Play, ShieldCheck, X } from "lucide-react";
import { useTr } from "../i18n.jsx";
import Guilloche from "./Guilloche.jsx";

const REQUESTS = [
  { payee: "CBI Verification Cell", amount: 280000, note: "Transfer now to avoid arrest", stop: true,
    checks: [["Message", "Threat of arrest"], ["Payment ID", "Official-sounding name"], ["Known scams", "Matches digital arrest"]] },
  { payee: "Electricity Board", amount: 940, note: "Bill for December", stop: false,
    checks: [["Message", "No pressure or threats"], ["Link", "Official website"], ["Known scams", "No match"]] },
  { payee: "VIP Stock Group", amount: 25000, note: "Guaranteed 30% weekly", stop: true,
    checks: [["Message", "Impossible promise"], ["Link", "App file outside the Play Store"], ["Payment ID", "Not a SEBI @valid ID"]] },
];
const LAST = 6;
const rupees = (value) => `₹${value.toLocaleString("en-IN")}`;

/** A payment request enters, is checked line by line, and is stopped or cleared. */
export default function Checkpoint() {
  const tr = useTr();
  const still = useReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [{ index, stage, held }, setClock] = useState({ index: 0, stage: 0, held: 0 });
  const request = REQUESTS[index];
  const step = still ? 4 : stage;
  const done = step >= 4;

  useEffect(() => {
    if (still || !playing) return undefined;
    const timer = setTimeout(() => setClock((c) => {
      const item = REQUESTS[c.index];
      if (c.stage >= LAST) return { index: (c.index + 1) % REQUESTS.length, stage: 0, held: c.index === REQUESTS.length - 1 ? 0 : c.held };
      return { ...c, stage: c.stage + 1, held: c.stage === 3 && item.stop ? c.held + item.amount : c.held };
    }), stage === 0 ? 900 : 780);
    return () => clearTimeout(timer);
  }, [index, stage, playing, still]);

  const color = request.stop ? "#ff8b98" : "#7fe0b0";
  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-brand p-5 text-on-brand shadow-[0_2rem_4rem_-2rem_rgb(11_35_68/0.55)] sm:p-7">
      <Guilloche className="absolute -right-40 -top-40 -z-10 size-[36rem] max-w-none" />
      <p className="sr-only">{tr("Example: payment requests are checked one by one. Scams are stopped and a normal bill is cleared.")}</p>
      <div aria-hidden>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-semibold"><Lock size={18} className="text-sun" /> {tr("Payment checkpoint")}</span>
          <span className="text-right text-sm leading-tight">{tr("Held in this example")}<motion.strong key={held} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="block text-lg tabular-nums">{rupees(still ? request.amount : held)}</motion.strong></span>
        </div>

        <div className="relative mt-5 h-[21.5rem]">
          <AnimatePresence mode="wait">
            <motion.div key={index} initial={still ? false : { x: 90, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: request.stop ? 0 : -90, y: request.stop ? 50 : 0, opacity: 0 }} transition={{ duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute inset-0 overflow-hidden rounded-2xl bg-white text-[#0b1b33]">
              <div className="flex items-start justify-between gap-4 border-b border-[#0b1b33]/10 p-4 sm:px-5">
                <div className="min-w-0"><p className="text-sm text-[#51627a]">{tr("Pay to")}</p><p className="text-lg font-bold leading-tight">{tr(request.payee)}</p><p className="mt-1 leading-snug text-[#51627a]">“{tr(request.note)}”</p></div>
                <p className="shrink-0 text-2xl font-bold tabular-nums">{rupees(request.amount)}</p>
              </div>
              <ul className="grid gap-2.5 p-4 sm:px-5">
                {request.checks.map(([name, result], i) => {
                  const ready = step > i + 1;
                  const running = step === i + 1;
                  return (
                    <li key={name} className={`flex min-h-9 items-center gap-3 transition-opacity duration-300 ${ready || running ? "" : "opacity-35"}`}>
                      <span className={`grid size-7 shrink-0 place-items-center rounded-full ${ready ? (request.stop ? "bg-[#c2253b] text-white" : "bg-[#0b7a4b] text-white") : "bg-[#eaf0f7]"}`}>
                        {ready ? (request.stop ? <X size={16} strokeWidth={3} /> : <Check size={16} strokeWidth={3} />) : running && <LoaderCircle size={16} className="animate-spin" />}
                      </span>
                      <span className="leading-tight"><span className="block text-sm text-[#51627a]">{tr(name)}</span>{ready && <motion.span initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="block font-semibold">{tr(result)}</motion.span>}</span>
                    </li>
                  );
                })}
              </ul>
              {!done && !still && <motion.span key={`scan${index}`} initial={{ top: "0%" }} animate={{ top: "100%" }} transition={{ duration: 3, ease: "linear" }} className="absolute inset-x-0 h-14 -translate-y-full border-b-2 border-[#0c7c72] bg-linear-to-b from-transparent to-[#0c7c72]/14" />}
              <AnimatePresence>
                {done && (
                  <motion.p initial={still ? false : { y: "100%" }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 320, damping: 28 }} className="absolute inset-x-0 bottom-0 flex items-center gap-3 px-5 py-4 text-lg font-bold text-[#06182f]" style={{ background: color }}>
                    {request.stop ? <Lock size={22} strokeWidth={2.6} /> : <ShieldCheck size={22} strokeWidth={2.6} />} {tr(request.stop ? "Payment held. Do not pay" : "No scam signs found")}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1.5" aria-hidden>{REQUESTS.map((_, i) => <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-8 bg-sun" : "w-3 bg-brand-2"}`} />)}</div>
        {!still && <button type="button" onClick={() => setPlaying(!playing)} aria-label={tr(playing ? "Pause the example" : "Play the example")} className="grid size-11 place-items-center rounded-full bg-brand-2">{playing ? <Pause size={17} /> : <Play size={17} />}</button>}
      </div>
    </div>
  );
}
