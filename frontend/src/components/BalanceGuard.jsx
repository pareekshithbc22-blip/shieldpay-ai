import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Clock3, LoaderCircle, Lock, Pause, Play } from "lucide-react";
import { useTr } from "../i18n.jsx";

const REQUESTS = [
  { payee: "CBI Verification Cell", amount: 280000, held: true, reason: "Threat of arrest", x: 170, y: 84, fall: "M170 84C205 90 214 214 262 220L330 222" },
  { payee: "Electricity Board", amount: 940, held: false, reason: "Official website", x: 345, y: 66 },
  { payee: "VIP Stock Group", amount: 25000, held: true, reason: "Impossible promise", x: 520, y: 58, fall: "M520 58C545 62 552 104 588 110L640 112" },
];
const LINE = "M0 112C40 108 58 82 96 88S140 90 170 84S225 98 262 82S312 62 345 66S400 86 438 74S490 52 520 58S590 50 640 38";
const START = 412600;
const STOPS = [REQUESTS[0].x, REQUESTS[1].x, REQUESTS[2].x, 640];
const rupees = (value) => `₹${value.toLocaleString("en-IN")}`;

/** An example account. Scam payments are held, so the balance never takes the red path. */
export default function BalanceGuard() {
  const tr = useTr();
  const still = useReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(0); // two ticks for each request (checking, decided), then a rest
  const now = still ? 6 : tick;
  const decided = (index) => now >= index * 2 + 1;
  const checking = (index) => now === index * 2;

  useEffect(() => {
    if (still || !playing) return undefined;
    const timer = setTimeout(() => setTick((t) => (t >= 7 ? 0 : t + 1)), tick >= 6 ? 2200 : tick % 2 ? 1900 : 1500);
    return () => clearTimeout(timer);
  }, [tick, playing, still]);

  const reveal = STOPS[Math.min(3, Math.floor(now / 2))];
  const saved = REQUESTS.reduce((sum, item, i) => sum + (item.held && decided(i) ? item.amount : 0), 0);
  const balance = START - (decided(1) ? REQUESTS[1].amount : 0);

  return (
    <div className="relative rounded-3xl border border-white/60 bg-panel/80 p-3 shadow-[0_2.5rem_5rem_-2.5rem_rgb(7_58_42/0.45)] sm:p-4">
      <p className="sr-only">{tr("Example account: two scam payments are held and a normal bill is paid, so the balance stays safe.")}</p>
      <div aria-hidden className="grid gap-3 text-left lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
        <div className="rounded-2xl bg-panel p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="text-soft">{tr("Balance in this example")}</p><p className="display text-4xl leading-tight tabular-nums sm:text-5xl">{rupees(balance)}</p></div>
            <div className="rounded-xl bg-mint px-4 py-2.5"><p className="flex items-center gap-1.5 text-sm font-medium"><Lock size={15} /> {tr("Kept from scammers")}</p><motion.p key={saved} initial={still ? false : { y: 8, opacity: 0.2 }} animate={{ y: 0, opacity: 1 }} className="text-2xl font-bold leading-tight tabular-nums">{rupees(saved)}</motion.p></div>
          </div>
          <svg viewBox="0 0 640 250" className="mt-3 w-full overflow-visible">
            <defs>
              <linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--bar)" stopOpacity="0.34" /><stop offset="1" stopColor="var(--bar)" stopOpacity="0" /></linearGradient>
              <clipPath id="shown"><motion.rect x="0" y="-20" height="290" initial={false} animate={{ width: reveal }} transition={{ duration: tick === 0 ? 0.5 : 1.2, ease: "easeInOut" }} /></clipPath>
            </defs>
            {[60, 120, 180, 240].map((y) => <line key={y} x1="0" x2="640" y1={y} y2={y} stroke="var(--line)" strokeDasharray="3 7" />)}
            <g clipPath="url(#shown)"><path d={`${LINE}V250H0Z`} fill="url(#under)" /><path d={LINE} fill="none" stroke="var(--bar)" strokeWidth="4" strokeLinecap="round" /></g>
            {REQUESTS.map((item, i) => item.held && (
              <motion.path key={item.payee} d={item.fall} fill="none" stroke="var(--danger)" strokeWidth="3" strokeLinecap="round" initial={false} animate={{ pathLength: decided(i) ? 1 : 0, opacity: decided(i) ? 0.75 : 0 }} transition={{ duration: decided(i) ? 0.9 : 0.2 }} />
            ))}
            <motion.text x="338" y="226" className="fill-danger text-[17px] font-semibold" initial={false} animate={{ opacity: decided(0) ? 1 : 0 }} transition={{ delay: decided(0) ? 0.7 : 0 }}>{tr("If you had paid")}</motion.text>
            {REQUESTS.map((item, i) => (
              <motion.g key={item.x} initial={false} animate={{ opacity: decided(i) || checking(i) ? 1 : 0 }}>
                {checking(i) && <motion.circle cx={item.x} cy={item.y} fill="var(--bar)" animate={{ r: [8, 26], opacity: [0.45, 0] }} transition={{ duration: 1, repeat: Infinity }} />}
                <circle cx={item.x} cy={item.y} r="9" strokeWidth="4" stroke="var(--panel)" fill={decided(i) ? (item.held ? "var(--danger)" : "var(--safe)") : "var(--ink)"} />
              </motion.g>
            ))}
          </svg>
        </div>
        <div className="rounded-2xl bg-panel p-5 sm:p-6">
          <p className="text-lg font-bold">{tr("Payment requests")}</p>
          <ul className="mt-2 divide-y divide-line">
            {REQUESTS.map((item, i) => (
              <li key={item.payee} className={`py-4 transition-opacity duration-300 ${decided(i) || checking(i) ? "" : "opacity-45"}`}>
                <div className="flex items-baseline justify-between gap-3"><span className="font-semibold leading-tight">{tr(item.payee)}</span><span className={`font-bold tabular-nums ${decided(i) && item.held ? "text-soft line-through" : ""}`}>{rupees(item.amount)}</span></div>
                <p className="mt-1.5 flex min-h-7 items-center gap-2 text-sm font-semibold">
                  {decided(i) ? (
                    <motion.span initial={still ? false : { scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 24 }} className={`flex items-center gap-1.5 rounded-md px-2 py-0.5 ${item.held ? "bg-rose text-danger" : "bg-mint text-safe"}`}>
                      {item.held ? <Lock size={14} strokeWidth={2.8} /> : <Check size={14} strokeWidth={3} />} {tr(item.held ? "Held" : "Paid")}
                    </motion.span>
                  ) : checking(i) ? <><LoaderCircle size={16} className="animate-spin" /> {tr("Checking")}</> : <><Clock3 size={15} /> {tr("Waiting")}</>}
                  {decided(i) && <span className="font-medium text-soft">{tr(item.reason)}</span>}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {!still && <button type="button" onClick={() => setPlaying(!playing)} aria-label={tr(playing ? "Pause the example" : "Play the example")} className="absolute -bottom-5 right-6 grid size-11 place-items-center rounded-full border border-line bg-panel shadow-lg">{playing ? <Pause size={17} /> : <Play size={17} />}</button>}
    </div>
  );
}
