import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Bot, ChevronLeft, ChevronRight, ClipboardPaste, House, LayoutGrid, LifeBuoy, Phone as PhoneIcon, PhoneCall, QrCode, ShieldCheck } from "lucide-react";
import { getScams } from "../api.js";
import { VERDICTS } from "../content.js";
import { GUIDES } from "../guides.js";
import { useLanguage } from "../i18n.jsx";
import GuideIcon from "./GuideIcon.jsx";

const SHIELD = "M16 2 4 6.500v8.500c0 7.500 5 12.800 12 15 7-2.200 12-7.500 12-15V6.500z";

/** First screen of the phone app: the name and one button, nothing else. */
export function PhoneWelcome() {
  const { tr } = useLanguage();
  const still = useReducedMotion();
  return (
    <main className="mesh flex h-dvh flex-col items-center justify-between overflow-hidden px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)] text-center">
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="relative grid size-36 place-items-center">
          {!still && [0, 1].map((ring) => <motion.span key={ring} aria-hidden className="absolute inset-0 rounded-[2.6rem] border-2 border-bar" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1.6, opacity: [0, 0.5, 0] }} transition={{ duration: 2.8, delay: 1 + ring * 1.4, repeat: Infinity, ease: "easeOut" }} />)}
          <motion.span initial={still ? false : { scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 18 }} className="grid size-36 place-items-center rounded-[2.6rem] bg-panel shadow-[0_1.5rem_3rem_-1rem_rgb(7_58_42/0.35)]">
            <svg viewBox="0 0 32 32" className="size-22" aria-hidden>
              <path d={SHIELD} fill="var(--shield)" />
              <motion.path d="m10.800 16.200 3.700 3.700 7-7.400" fill="none" stroke="#c9f58f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.4, duration: 0.5 }} />
            </svg>
          </motion.span>
        </div>
        <h1 className="mt-9 !text-[2.4rem] leading-tight">ShieldPay AI</h1>
      </div>
      <a href="#home" className="btn btn-main min-h-15 w-full max-w-md rounded-2xl text-lg">{tr("Open dashboard")} <ArrowRight size={20} aria-hidden /></a>
    </main>
  );
}

/** Home screen of the phone app: check, two urgent actions, and little else. */
export function PhoneHome({ onCheck }) {
  const { tr, ui } = useLanguage();
  const [text, setText] = useState("");
  const [last, setLast] = useState(null);
  const now = new Date();
  const guide = GUIDES[Math.floor(now.getTime() / 86_400_000) % GUIDES.length];
  const hour = now.getHours();
  // Browsers allow reading the clipboard only on a secure address.
  const canPaste = Boolean(navigator.clipboard?.readText);

  useEffect(() => { getScams({ source: "scan", page_size: 1 }).then((page) => setLast(page.items[0] ?? null)).catch(() => undefined); }, []);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <section className="mesh rounded-[1.75rem] p-5">
        <p>{tr(hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening")}</p>
        <h1 className="leading-tight">{tr("Got a message you do not trust?")}</h1>
        <form onSubmit={(event) => { event.preventDefault(); if (text.trim()) onCheck({ text, run: true }); }} className="mt-4">
          <div className="relative">
            <label htmlFor="phone-text" className="sr-only">{ui.messageLabel}</label>
            <textarea id="phone-text" rows={3} maxLength={8000} value={text} onChange={(event) => setText(event.target.value)} placeholder={ui.messagePlaceholder} className="w-full resize-none rounded-2xl bg-panel px-4 py-3 leading-snug" />
            {canPaste && !text && <button type="button" onClick={() => navigator.clipboard.readText().then((words) => setText(words.slice(0, 8000))).catch(() => undefined)} className="absolute bottom-3 right-2 flex min-h-10 items-center gap-1.5 rounded-xl bg-mint px-3 font-semibold text-accent"><ClipboardPaste size={17} aria-hidden /> {tr("Paste")}</button>}
          </div>
          <button type="submit" disabled={!text.trim()} className="btn btn-main mt-2 min-h-13 w-full rounded-2xl"><ShieldCheck size={20} aria-hidden /> {ui.check}</button>
        </form>
      </section>

      <div className="grid grid-cols-2 gap-3">
        {[["call", PhoneCall, "On a call now", "Tap what they say", "bg-brand text-on-brand"], ["rescue", LifeBuoy, "I already paid", "Do this first", "bg-rose text-danger"]].map(([id, Icon, name, hint, tint]) => (
          <a key={id} href={`#${id}`} className={`flex min-h-32 flex-col justify-between rounded-[1.75rem] p-4 active:scale-[0.97] ${tint}`}>
            <Icon size={26} aria-hidden /><span><span className="block text-lg font-bold leading-tight">{tr(name)}</span><span className="block text-sm leading-snug">{tr(hint)}</span></span>
          </a>
        ))}
      </div>

      {last && (
        <a href="#mine" className="glass flex items-center gap-4 rounded-[1.75rem] p-4 active:bg-raised">
          <span className="grid size-13 shrink-0 place-items-center rounded-full border-4 font-bold tabular-nums" style={{ borderColor: VERDICTS[last.verdict].color }}>{last.risk_score}</span>
          <span className="min-w-0 flex-1"><span className="block text-sm text-soft">{tr("Your last check")}</span><span className="block truncate font-bold">{tr(last.category)}</span></span><ChevronRight size={20} className="text-soft" aria-hidden />
        </a>
      )}
      <a href={`#guides/${guide.id}`} className="glass flex items-center gap-4 rounded-[1.75rem] p-4 active:bg-raised">
        <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-mint text-accent"><GuideIcon id={guide.id} size={24} /></span>
        <span className="min-w-0 flex-1"><span className="block text-sm text-soft">{tr("Scam to know today")}</span><span className="block font-bold leading-tight">{tr(guide.name)}</span></span><ChevronRight size={20} className="text-soft" aria-hidden />
      </a>
    </div>
  );
}

/** Every page, as grouped rows. */
function PhoneMenu({ menu }) {
  const { tr } = useLanguage();
  return (
    <div className="grid gap-6">
      <h1>{tr("More")}</h1>
      {menu.map(([group, items]) => (
        <section key={group}>
          <h2 className="mb-2 px-2 font-semibold text-soft">{tr(group)}</h2>
          <ul className="glass divide-y divide-line overflow-hidden rounded-[1.5rem]">
            {items.filter(([id]) => id !== "home" && id !== "phone").map(([id, Icon, name]) => (
              <li key={id}><a href={`#${id}`} className={`flex min-h-14 items-center gap-4 px-4 font-semibold active:bg-mint ${id === "rescue" ? "text-danger" : ""}`}><Icon size={22} aria-hidden /> <span className="flex-1">{tr(name)}</span><ChevronRight size={19} className="text-soft" aria-hidden /></a></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

const TABS = [["home", House, "Home"], ["qr", QrCode, "Scan"], ["check", ShieldCheck, "Check"], ["ask", Bot, "Ask AI"], ["menu", LayoutGrid, "More"]];

/** Frame of the phone app: a slim top bar, one page, and a tab bar with Check in the middle. */
export function PhoneShell({ page, menu, notice, kept, children }) {
  const { tr } = useLanguage();
  const main = TABS.some(([id]) => id === page);
  const active = main ? page : "menu";
  return (
    <div className="phone-app flex min-h-dvh flex-col bg-page">
      <header className="sticky top-0 z-30 grid min-h-14 grid-cols-[3rem_1fr_auto] items-center bg-page/90 px-2 pt-[env(safe-area-inset-top)] backdrop-blur-lg">
        {main ? <img src="/shield.svg" alt="" className="ml-2 size-8" /> : <button type="button" onClick={() => (window.history.length > 1 ? window.history.back() : (window.location.hash = "home"))} aria-label={tr("Back")} className="grid size-12 place-items-center rounded-full active:bg-mint"><ChevronLeft size={27} /></button>}
        <p className={`truncate text-lg font-bold ${main ? "pl-1" : ""}`}>{main ? "ShieldPay AI" : tr("Back")}</p>
        <a href="tel:1930" className="mr-1 flex min-h-10 items-center gap-1.5 rounded-full bg-rose px-3.5 font-bold text-danger"><PhoneIcon size={16} aria-hidden /> 1930</a>
      </header>
      {notice}
      <main className="flex-1 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-3">
        {kept}
        <AnimatePresence mode="wait" initial={false}>
          {!["check", "ask"].includes(page) && (
            <motion.div key={page} initial={{ opacity: 0, x: main ? 0 : 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
              {page === "menu" ? <PhoneMenu menu={menu} /> : children}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <nav aria-label={tr("Main menu")} className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 rounded-t-[1.5rem] border-t border-line bg-panel px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-1rem_2rem_-1.5rem_rgb(7_58_42/0.35)]">
        {TABS.map(([id, Icon, name]) => {
          const on = active === id;
          return id === "check" ? (
            <a key={id} href="#check" aria-current={on ? "page" : undefined} className="relative flex min-h-17 flex-col items-center justify-end pb-2 text-sm font-semibold">
              <span className="absolute -top-5 grid size-15 place-items-center rounded-full border-4 border-page bg-brand text-on-brand active:scale-95"><Icon size={27} aria-hidden /></span>{tr(name)}
            </a>
          ) : (
            <a key={id} href={`#${id}`} aria-current={on ? "page" : undefined} className={`flex min-h-17 min-w-0 flex-col items-center justify-end gap-1 pb-2 text-sm font-semibold ${on ? "text-ink" : "text-soft"}`}>
              <motion.span animate={{ y: on ? -2 : 0 }}><Icon size={23} strokeWidth={on ? 2.6 : 2} className={on ? "text-accent" : ""} aria-hidden /></motion.span><span className="max-w-full truncate px-1">{tr(name)}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
