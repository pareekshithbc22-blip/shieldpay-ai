import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTr } from "../i18n.jsx";
import { Hand, Pause, Play } from "lucide-react";

const SCENES = [
  {
    from: "Unknown number", pay: "Pay ₹2,80,000",
    parts: ["This is ", ["CBI Delhi", "Fake authority"], ". You are under ", ["digital arrest", "No such thing in law"], ". Stay on video and ", ["do not tell anyone", "Isolation"], ". Transfer the amount for verification."],
  },
  {
    from: "VIP Stock Group", pay: "Pay ₹25,000",
    parts: [["Guaranteed 30% weekly", "Impossible promise"], " returns! ", ["Only 10 seats left", "False hurry"], ". Install ", ["trade-pro.apk", "Unsafe app file"], " and deposit now."],
  },
  {
    from: "HR, online job", pay: "Pay ₹5,000",
    parts: ["Like videos and ", ["earn ₹5,000 a day", "Easy-money bait"], ". To unlock your salary, ", ["pay a refundable deposit", "Money first"], ". Or ", ["rent us your bank account", "Money mule trap"], "."],
  },
];
const TICK = 1150;

/** A looping example of what the app does: a message arrives, its tricks light up, the payment is held. */
export default function PhoneDemo() {
  const tr = useTr();
  const still = useReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [{ scene, stage }, setClock] = useState({ scene: 0, stage: 0 });
  const { from, pay, parts } = SCENES[scene];
  const tricks = parts.filter(Array.isArray);
  const end = tricks.length + 1;
  const shown = still ? end : stage;

  useEffect(() => {
    if (still || !playing) return undefined;
    const timer = setTimeout(
      () => setClock((c) => (c.stage > end + 1 ? { scene: (c.scene + 1) % SCENES.length, stage: 0 } : { ...c, stage: c.stage + 1 })),
      stage === 0 ? 1500 : TICK,
    );
    return () => clearTimeout(timer);
  }, [stage, scene, playing, still, end]);

  let count = 0;
  const held = shown >= end;
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <p className="sr-only">{tr("Example: a scam message arrives, ShieldPay marks each trick in it, and the payment is put on hold.")}</p>
      <div aria-hidden className="rounded-[2.5rem] border border-transparent bg-[#062019] p-3 text-white shadow-2xl">
        <div className="flex h-[29rem] flex-col overflow-hidden rounded-[1.9rem] bg-[#f3faf6]">
          <div className="flex items-center gap-3 bg-[#0b3b31] text-white px-5 py-3.5">
            <span className="grid size-9 place-items-center rounded-full bg-[#ffb81c] text-[#0b3b31] font-bold">{from[0]}</span>
            <span className="font-semibold leading-tight">{from}</span>
          </div>
          <div className="flex-1 px-4 pt-5">
            <AnimatePresence mode="wait">
              <motion.div key={scene} initial={still ? false : { opacity: 0, y: 26, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16 }} transition={{ type: "spring", stiffness: 260, damping: 24 }}
                className="rounded-2xl rounded-tl-sm bg-white text-[#12241e] shadow-md px-4 py-3 leading-[1.55]">
                {parts.map((part, index) => {
                  if (!Array.isArray(part)) return <span key={index}>{part}</span>;
                  count += 1;
                  const on = shown >= count;
                  return <span key={index} className="rounded px-0.5 transition-colors duration-300" style={on ? { background: "#ff7488", color: "#2a0511" } : undefined}>{part[0]}</span>;
                })}
              </motion.div>
            </AnimatePresence>
            <div className="mt-4 flex flex-wrap gap-2">
              <AnimatePresence>
                {tricks.slice(0, Math.min(shown, tricks.length)).map(([, name]) => (
                  <motion.span key={`${scene}${name}`} initial={still ? false : { opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 22 }}
                    className="rounded-full border border-[#e0455c] px-3 py-0.5 text-sm font-medium text-[#a3122c] bg-white">{tr(name)}</motion.span>
                ))}
              </AnimatePresence>
            </div>
          </div>
          <div className="relative p-4">
            <div className={`rounded-xl py-3.5 text-center text-lg font-bold transition-colors duration-300 ${held ? "bg-[#d5e2dc] text-[#5c7269]" : "bg-[#0e7c61]"}`}>{pay}</div>
            <AnimatePresence>
              {held && (
                <motion.div initial={still ? false : { scale: 2.4, opacity: 0, rotate: 8 }} animate={{ scale: 1, opacity: 1, rotate: -4 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 20 }}
                  className="absolute inset-x-6 top-1.5 flex items-center justify-center gap-2.5 rounded-xl bg-[#ff7488] py-4 text-2xl font-extrabold text-[#2a0511] shadow-xl">
                  <Hand size={26} strokeWidth={2.6} /> {tr("Payment held")}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      {!still && (
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={tr(playing ? "Pause the example" : "Play the example")}
          className="absolute -bottom-5 right-6 grid size-11 place-items-center rounded-full border border-line bg-dialog text-ink shadow-lg">
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
      )}
    </div>
  );
}
