import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, LoaderCircle, Lock, Pause, Play, X } from "lucide-react";
import { AGENTS, UI, VERDICT_WORDS } from "../content.js";
import { GUIDES } from "../guides.js";
import { LANGUAGES, useLanguage } from "../i18n.jsx";
import { SAVED, SAVED_SOURCE, SECONDS_EACH } from "../official.js";
import BalanceGuard from "./BalanceGuard.jsx";
import FraudChart from "./FraudChart.jsx";
import GuideIcon from "./GuideIcon.jsx";
import Shield3D from "./Shield3D.jsx";
import Tilt from "./Tilt.jsx";

const PHRASES = ["Your parcel has illegal drugs", "Guaranteed 30% weekly returns", "Do not disconnect the call", "Your KYC expires today", "Scan this QR to receive money", "Rent us your bank account", "Install this APK to continue", "I am calling from the CBI", "Mum, this is my new number", "Your power will be cut tonight"];
const AGENT_TEXT = {
  red_flag: ["Reads the message or screenshot and finds threats, false deadlines and requests for codes.", [["Pressure to act fast", "“within 1 hour”"], ["Threat of arrest or police case", "“arrest warrant”"], ["Tells you to keep it secret", "“do not tell anyone”"]]],
  link: ["Checks who owns each web address and how new it is, without opening it.", [["Imitates a bank", "sbi-kyc-update.example"], ["Brand-new domain", "Registered 5 days ago"], ["App file outside the Play Store", "app.apk"]]],
  osint: ["Looks for fraud reports and compares names with an official list.", [["News headlines", "Reports of the same trick"], ["Official domain list", "No match for this sender"], ["Official website", "sebi.gov.in"]]],
  investigator: ["Decides for itself what else to check, uses a tool, reads the result and decides again.", [["It thinks", "The sender claims to be from SEBI"], ["It uses a tool", "Find official contact"], ["It decides", "The sender does not match"]]],
  verdict: ["Weighs all the evidence into one score, a plain answer and clear next steps.", [["Risk score", "96 out of 100"], ["Verdict", "High-risk scam. Do not pay"], ["Next step", "Block the sender. Call 1930 if you paid"]]],
};
const DOES = ["Explains why something looks like a scam", "Shows where every finding came from", "Works for basic checks without AI", "Removes personal details before saving"];
const NEVER = ["Asks for your OTP, PIN or password", "Touches your bank account or money", "Opens the suspicious link", "Promises that a stranger is safe"];
const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-6";

/** Moves to the next item on a timer while on screen, until the person picks one. */
function useTurns(count, ms) {
  const box = useRef(null);
  const seen = useInView(box, { amount: 0.35 });
  const still = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (still || !seen || held) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), ms);
    return () => clearTimeout(timer);
  }, [index, seen, still, held, count, ms]);
  return [box, index, (next) => { setIndex(next); setHeld(true); }];
}

function Steps() {
  const { tr } = useLanguage();
  const [box, step, pick] = useTurns(3, 2400);
  const items = [
    ["Paste what they sent", "A message, link, UPI ID, QR code or screenshot.", <p key="a" className="rounded-2xl rounded-bl-sm bg-raised px-4 py-3 leading-snug">{tr("Your account will be blocked today. Update KYC now.")}</p>],
    ["Agents investigate", "Five AI agents look for tricks and check links and names.", <ul key="b" className="grid gap-2.5">{["Pressure", "Fake link", "Known scam"].map((name, i) => <li key={name} className="flex items-center gap-2.5 font-medium">{step === 1 && i === 2 ? <LoaderCircle size={19} className="animate-spin" /> : <span className="grid size-5 place-items-center rounded-full bg-brand text-on-brand"><Check size={13} strokeWidth={3.5} /></span>} {tr(name)}</li>)}</ul>],
    ["Pay, wait or stop", "You get a score, the reasons and exactly what to do next.", <div key="c" className="flex items-center gap-4"><span className="grid size-16 place-items-center rounded-full border-[6px] border-danger text-xl font-bold tabular-nums">94</span><strong className="text-lg leading-tight text-danger">{tr("Do not pay")}</strong></div>],
  ];
  return (
    <ol ref={box} className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-3">
      {items.map(([title, text, picture], index) => (
        <li key={title}>
          <button type="button" onClick={() => pick(index)} aria-pressed={step === index} className="group w-full text-left">
            <div className="h-1 overflow-hidden rounded-full bg-line"><motion.i className="block h-full bg-bar" initial={false} animate={{ width: step >= index ? "100%" : "0%" }} transition={{ duration: 0.5 }} /></div>
            <h3 className="mt-5 text-2xl font-bold leading-tight">{index + 1}. {tr(title)}</h3>
            <p className="mt-1.5 leading-snug text-soft">{tr(text)}</p>
            <div aria-hidden className={`glass mt-5 flex min-h-36 items-center rounded-2xl p-5 transition-opacity duration-300 [&>*]:w-full ${step === index ? "" : "opacity-55"}`}>{picture}</div>
          </button>
        </li>
      ))}
    </ol>
  );
}

function AgentShow() {
  const { tr, ui } = useLanguage();
  const [box, index, pick] = useTurns(AGENTS.length, 3200);
  const { id } = AGENTS[index];
  const [text, findings] = AGENT_TEXT[id];
  return (
    <div ref={box} className="glass mt-10 grid overflow-hidden rounded-3xl lg:grid-cols-[21rem_minmax(0,1fr)]">
      <ul className="border-line max-lg:flex max-lg:overflow-x-auto max-lg:border-b lg:border-r">
        {AGENTS.map((agent, i) => (
          <li key={agent.id} className="max-lg:shrink-0">
            <button type="button" aria-pressed={i === index} onClick={() => pick(i)} className="relative flex min-h-14 w-full items-center gap-4 whitespace-nowrap px-5 text-left text-lg font-semibold text-soft aria-pressed:text-ink lg:min-h-20 lg:px-6">
              {i === index && <motion.span layoutId="agent" className="absolute inset-0 bg-mint" transition={{ duration: 0.25 }} />}
              <agent.icon size={23} className="relative shrink-0" aria-hidden /> <span className="relative">{ui.agents[agent.id][1]}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mesh flex min-h-80 flex-col justify-between gap-8 p-6 sm:p-9">
        <p className="max-w-xl text-2xl font-semibold leading-snug">{tr(text)}</p>
        <ul key={id} className="grid gap-2.5">
          {findings.map(([name, value], i) => (
            <motion.li key={name} initial={{ opacity: 0, rotateX: -70, y: 24 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ delay: 0.12 + i * 0.18, type: "spring", stiffness: 190, damping: 20 }} style={{ transformPerspective: 900, transformOrigin: "center top" }} className="flex flex-wrap items-baseline justify-between gap-x-6 rounded-xl bg-panel/85 px-5 py-3.5"><span className="font-semibold">{tr(name)}</span><span className="text-soft">{tr(value)}</span></motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ScamShow() {
  const { tr } = useLanguage();
  const [index, setIndex] = useState(0);
  const guide = GUIDES[index];
  return (
    <div className="mt-10 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <ul className="border-t border-line">
        {GUIDES.map((item, i) => (
          <li key={item.id} className="border-b border-line">
            <button type="button" aria-pressed={i === index} onClick={() => setIndex(i)} onMouseEnter={() => setIndex(i)} className="flex min-h-12 w-full items-center gap-4 py-2 text-left text-lg font-semibold text-soft transition-[padding,color] duration-200 aria-pressed:pl-3 aria-pressed:text-ink sm:text-xl">
              <GuideIcon id={item.id} size={21} className="shrink-0" /> {tr(item.name)}
            </button>
          </li>
        ))}
      </ul>
      <div className="mesh rounded-3xl p-6 sm:p-9 lg:sticky lg:top-24 lg:self-start">
        <motion.div key={guide.id} initial={{ opacity: 0, rotateY: -28, x: 30 }} animate={{ opacity: 1, rotateY: 0, x: 0 }} transition={{ type: "spring", stiffness: 170, damping: 22 }} style={{ transformPerspective: 1100, transformOrigin: "left center" }}>
          <h3 className="display text-3xl leading-tight sm:text-4xl">{tr(guide.hook)}</h3>
          <ol className="mt-6 grid gap-4 text-lg leading-snug">{guide.how.map((line, i) => <li key={line} className="flex gap-4"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand font-bold text-on-brand">{i + 1}</span> {tr(line)}</li>)}</ol>
          <p className="mt-6 rounded-xl bg-panel/85 p-4 font-semibold leading-snug">{tr(guide.act)}</p>
        </motion.div>
      </div>
    </div>
  );
}

function DoNotPay() {
  const all = LANGUAGES.map(({ id, label }) => [label, id === "en" ? UI.en.verdicts.HIGH_RISK_SCAM : UI[id]?.verdicts.HIGH_RISK_SCAM ?? VERDICT_WORDS[id][2], id]);
  const [box, index, pick] = useTurns(all.length, 2200);
  const [, words, id] = all[index];
  return (
    <div ref={box}>
      <div className="mesh grid min-h-48 place-items-center overflow-hidden rounded-3xl px-6 py-8 text-center sm:min-h-60" aria-hidden>
        <AnimatePresence mode="wait"><motion.p key={id} lang={id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.25 }} className="display text-3xl sm:text-5xl">{words}</motion.p></AnimatePresence>
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1">{all.map(([label, , code], i) => <li key={code}><button type="button" lang={code} aria-pressed={i === index} onClick={() => pick(i)} className="min-h-11 border-b-2 border-transparent text-lg font-semibold text-soft aria-pressed:border-bar aria-pressed:text-ink">{label}</button></li>)}</ul>
    </div>
  );
}

export default function Landing() {
  const { tr } = useLanguage();
  const [moving, setMoving] = useState(true);
  const [turning, setTurning] = useState(true);
  const mainButton = useRef(null);
  const buttonSeen = useInView(mainButton, { initial: true });
  return (
    <div className="overflow-x-clip">
      <header className="fixed inset-x-0 top-0 z-30">
        <div className={`transition-colors duration-300 ${buttonSeen ? "" : "border-b border-line bg-panel/85 backdrop-blur-xl"}`}>
          <div className={`${wrap} flex min-h-16 items-center justify-between gap-3`}>
            <a href="#welcome" className="flex min-h-11 items-center gap-2.5 text-xl font-bold"><img src="/shield.svg" alt="" className="size-9" /> ShieldPay AI</a>
            {/* One Dashboard button at a time: this one appears only after the main one has scrolled away. */}
            {!buttonSeen && <motion.a initial={{ opacity: 0 }} animate={{ opacity: 1 }} href="#home" className="btn btn-main">{tr("Dashboard")}</motion.a>}
          </div>
        </div>
      </header>

      <section className="mesh mesh-live overflow-hidden pt-16">
        <div className={`${wrap} grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]`}>
          <div className="relative z-10 pt-10 lg:pt-0">
            <h1 className="text-[2.7rem] leading-[1.08] xl:text-[3.4rem]">{tr("Hold the payment.")}<br />{tr("Check it first.")}</h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed">{tr("Someone is asking you for money and something feels wrong. AI agents investigate the message and tell you plainly whether to pay.")}</p>
            <a ref={mainButton} href="#home" className="btn btn-main group mt-8 min-h-14 px-8 text-lg">{tr("Open the dashboard")} <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" aria-hidden /></a>
          </div>
          <div className="relative">
            <Shield3D playing={turning} className="h-[26rem] lg:-mr-16 lg:h-[37rem] xl:-mr-28" />
            <button type="button" onClick={() => setTurning(!turning)} aria-label={tr(turning ? "Pause the animation" : "Play the animation")} className="absolute bottom-6 right-0 grid size-11 place-items-center rounded-full border border-line bg-panel motion-reduce:hidden">{turning ? <Pause size={17} /> : <Play size={17} />}</button>
          </div>
        </div>
        <div className={`${wrap} pb-20 pt-4`}><Tilt><BalanceGuard /></Tilt></div>
      </section>

      <section aria-labelledby="phrases" className="border-b border-line bg-panel py-12">
        <div className={`${wrap} mb-6 flex items-center justify-between gap-4`}>
          <h2 id="phrases" className="text-2xl font-bold leading-tight">{tr("If you hear any of these, stop")}</h2>
          <button type="button" onClick={() => setMoving(!moving)} aria-label={tr(moving ? "Pause the moving text" : "Play the moving text")} className="btn btn-plain px-3 motion-reduce:hidden">{moving ? <Pause size={18} /> : <Play size={18} />}</button>
        </div>
        <div className={`ticker-box overflow-hidden ${moving ? "" : "paused"}`}><div className="ticker">
          {[0, 1].map((copy) => <ul key={copy} aria-hidden={copy > 0 || undefined} className="flex shrink-0 gap-10 pr-10 motion-reduce:flex-wrap">{PHRASES.map((phrase) => <li key={phrase} className="display flex items-center gap-10 whitespace-nowrap text-2xl sm:text-3xl">{tr(phrase)} <X size={24} strokeWidth={3.5} className="text-danger" aria-hidden /></li>)}</ul>)}
        </div></div>
      </section>

      <section aria-labelledby="scale" className={`${wrap} py-20`}>
        <h2 id="scale" className="display text-3xl leading-[1.12] sm:text-[2.6rem]">{tr("Reported losses grew 40 times in four years")}</h2>
        <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
          <Tilt className="h-full"><div className="glass h-full rounded-3xl p-5 sm:p-8"><FraudChart /></div></Tilt>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <div className="flex flex-col justify-between gap-6 rounded-3xl bg-rose p-6 sm:p-7"><p className="display text-5xl leading-none text-danger">{SECONDS_EACH}s</p><p className="text-lg leading-snug">{tr("One new complaint every {n} seconds, on average, in 2025.", { n: SECONDS_EACH })}</p></div>
            <div className="mesh flex flex-col justify-between gap-6 rounded-3xl p-6 sm:p-7"><p className="display text-3xl leading-tight">₹{SAVED.crore.toLocaleString("en-IN")} {tr("crore")}</p><p className="text-lg leading-snug">{tr("saved through the 1930 reporting system, across {n} complaints, by 30 June 2026.", { n: SAVED.complaints })} <a href={SAVED_SOURCE} target="_blank" rel="noopener noreferrer" className="text-base underline underline-offset-4">{tr("Government source")}</a></p></div>
          </div>
        </div>
      </section>

      <section aria-labelledby="how" className="border-y border-line bg-panel py-20"><div className={wrap}>
        <h2 id="how" className="display text-3xl leading-[1.12] sm:text-[2.6rem]">{tr("From doubt to answer in three steps")}</h2><Steps />
      </div></section>

      <section aria-labelledby="agents" className={`${wrap} py-20`}>
        <h2 id="agents" className="display text-3xl leading-[1.12] sm:text-[2.6rem]">{tr("Five agents work on every message")}</h2>
        <p className="mt-4 max-w-2xl text-lg text-soft">{tr("None of them can spend, send or sign in to anything. The findings below are examples.")}</p>
        <Tilt><AgentShow /></Tilt>
      </section>

      <section aria-labelledby="scams" className="border-y border-line bg-panel py-20"><div className={wrap}>
        <h2 id="scams" className="display text-3xl leading-[1.12] sm:text-[2.6rem]">{tr("Scams it knows")}</h2><ScamShow />
      </div></section>

      <section aria-labelledby="languages" className={`${wrap} grid items-center gap-12 py-20 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]`}>
        <div>
          <h2 id="languages" className="display text-3xl leading-[1.12] sm:text-[2.3rem]">{tr("A warning only helps if you understand it")}</h2>
          <p className="mt-4 text-lg leading-normal text-soft">{tr("Use ShieldPay AI in English and 12 Indian languages. It can also read the answer aloud if your phone has a voice for that language. Choose your language in Settings.")}</p>
        </div>
        <DoNotPay />
      </section>

      <section aria-labelledby="trust" className="border-t border-line bg-panel py-20"><div className={wrap}>
        <h2 id="trust" className="display text-3xl leading-[1.12] sm:text-[2.6rem]">{tr("What it does, and what it never does")}</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {[[DOES, "ShieldPay AI", Check, "mesh", "bg-brand text-on-brand"], [NEVER, "ShieldPay AI never", X, "bg-rose", "bg-danger text-page"]].map(([items, title, Icon, box, mark]) => (
            <div key={title} className={`rounded-3xl p-6 sm:p-9 ${box}`}>
              <h3 className="text-2xl font-bold">{tr(title)}</h3>
              <ul className="mt-5 grid gap-4 text-lg leading-snug">{items.map((item) => <li key={item} className="flex gap-3.5"><span className={`grid size-7 shrink-0 place-items-center rounded-full ${mark}`}><Icon size={16} strokeWidth={3.5} aria-hidden /></span> {tr(item)}</li>)}</ul>
            </div>
          ))}
        </div>
      </div></section>

      <footer className={`${wrap} flex flex-wrap items-center justify-between gap-6 py-10`}>
        <p className="max-w-2xl leading-snug text-soft">{tr("ShieldPay AI can make mistakes and is not a government service. If you have lost money, call 1930 or visit cybercrime.gov.in.")}</p>
        <span className="flex items-center gap-2 font-semibold"><Lock size={17} aria-hidden /> ShieldPay AI</span>
      </footer>
    </div>
  );
}
