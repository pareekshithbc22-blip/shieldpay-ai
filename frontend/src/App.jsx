import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { BookOpen, Bot, Calculator, GraduationCap, HeartPulse, History, House, KeyRound, Library, LifeBuoy, LoaderCircle, Menu, Phone, PhoneCall, QrCode, Settings, ShieldCheck, Smartphone, X } from "lucide-react";
import { getHealth, ONLINE } from "./api.js";
import AskPage from "./components/AskPage.jsx";
import CallPage from "./components/CallPage.jsx";
import Explorer from "./components/Explorer.jsx";
import GuidesPage from "./components/GuidesPage.jsx";
import { PhoneHome, PhoneShell, PhoneWelcome } from "./components/Phone.jsx";
import { HelplinesPage, MyChecksPage, PhonePage, SettingsPage } from "./components/MorePages.jsx";
import PracticePage from "./components/PracticePage.jsx";
import QrPage from "./components/QrPage.jsx";
import RescuePage from "./components/RescuePage.jsx";
import ReturnsPage from "./components/ReturnsPage.jsx";
import ScorePage from "./components/ScorePage.jsx";
import Verifier from "./components/Verifier.jsx";
import { useIsPhone } from "./device.js";
import { useLanguage } from "./i18n.jsx";

// Only the website needs these, so phones do not download them.
const Landing = lazy(() => import("./components/Landing.jsx"));
const Dashboard = lazy(() => import("./components/Dashboard.jsx"));

const MENU = [
  ["Check", [["home", House, "Dashboard"], ["check", ShieldCheck, "Check a message"], ["qr", QrCode, "Scan QR"], ["call", PhoneCall, "On a call now"], ["returns", Calculator, "Profit check"], ["ask", Bot, "Ask AI"]]],
  ["Get help", [["rescue", LifeBuoy, "I already paid"], ["helplines", Phone, "Official help"]]],
  ["Learn", [["guides", BookOpen, "Scam guides"], ["practice", GraduationCap, "Practise"], ["score", HeartPulse, "Safety score"]]],
  ["Records", [["mine", History, "My checks"], ["library", Library, "Scam library"]]],
  ["App", [["phone", Smartphone, "Use on phone"], ["settings", Settings, "Settings"]]],
];
const PAGES = Object.fromEntries(MENU.flatMap(([, items]) => items).map(([id, , name]) => [id, name]));
const BAR = [["home", House, "Home"], ["check", ShieldCheck, "Check"], ["ask", Bot, "Ask AI"], ["qr", QrCode, "Scan QR"]];
const KEPT = ["check", "ask"];

function route() {
  const [page, detail] = window.location.hash.slice(1).split("/");
  return page in PAGES || page === "menu" ? { page, detail } : { page: "welcome", detail: undefined };
}

function MenuList({ page, onPick }) {
  const { tr } = useLanguage();
  return MENU.map(([group, items]) => (
    <div key={group} className="mb-2.5">
      <h2 className="px-3 pb-1 text-sm font-semibold text-soft">{tr(group)}</h2>
      <ul>
        {items.map(([id, Icon, name]) => (
          <li key={id}>
            <a href={`#${id}`} onClick={onPick} aria-current={page === id ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-1 lg:min-h-9.5 font-semibold leading-tight aria-[current=page]:bg-brand aria-[current=page]:text-on-brand ${page === id ? "" : "hover:bg-raised"}`}>
              <Icon size={21} className="shrink-0" aria-hidden /> {tr(name)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ));
}

export default function App() {
  const { tr, status } = useLanguage();
  const [{ page, detail }, setRoute] = useState(route);
  const [opened, setOpened] = useState(() => new Set([route().page]));
  const [notice, setNotice] = useState("");
  const [toCheck, setToCheck] = useState(null);
  const [toAsk, setToAsk] = useState(null);
  const [installer, setInstaller] = useState(null);
  const drawer = useRef(null);
  const inside = page !== "welcome";
  const phone = useIsPhone();

  useEffect(() => {
    const onHash = () => {
      const next = route();
      setRoute(next);
      setOpened((old) => new Set(old).add(next.page));
      drawer.current?.close();
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    const onInstall = (event) => {
      event.preventDefault();
      setInstaller(event);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("beforeinstallprompt", onInstall);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("beforeinstallprompt", onInstall);
    };
  }, []);
  useEffect(() => { document.title = inside ? `${tr(PAGES[page] ?? "More")} | ShieldPay AI` : "ShieldPay AI"; }, [page, inside, tr]);

  const checkHealth = useCallback(() => {
    // The free online server sleeps when unused, so tell people why the first answer takes longer.
    const slow = ONLINE && setTimeout(() => setNotice("The checker is waking up. The first check can take about a minute."), 3000);
    return getHealth().finally(() => clearTimeout(slow)).then((health) => setNotice(health.message ?? "")).catch((error) => setNotice(error.message));
  }, []);
  useEffect(() => { checkHealth(); }, [checkHealth]);
  useEffect(() => {
    // While something is missing, look again so that the bar disappears once the key is saved.
    if (!notice) return undefined;
    const timer = setInterval(checkHealth, ONLINE ? 20000 : 5000);
    return () => clearInterval(timer);
  }, [notice, checkHealth]);

  const sendToCheck = (request) => { setToCheck({ ...request }); window.location.hash = "check"; };
  const sendToAsk = (text) => { setToAsk({ text }); window.location.hash = "ask"; };
  const install = () => { installer.prompt(); setInstaller(null); };

  if (!inside) return <MotionConfig reducedMotion="user">{phone ? <PhoneWelcome /> : <Suspense fallback={<div className="mesh min-h-dvh" />}><Landing /></Suspense>}</MotionConfig>;

  const message = (notice || status === "failed") && (
    <p role="status" className="no-print flex gap-2.5 bg-sunny px-4 py-2.5 leading-snug sm:px-6"><KeyRound size={19} className="mt-0.5 shrink-0" aria-hidden /> {notice ? tr(notice) : "Some text could not be translated right now, so it is shown in English. It will be tried again in a minute."}</p>
  );
  // The check and the chat stay loaded in the background, so leaving them does not lose anything.
  const kept = KEPT.map((id) => opened.has(id) && (
    <div key={id} hidden={page !== id}>
      {id === "check" ? <Verifier incoming={toCheck} onAsk={sendToAsk} /> : <AskPage incoming={toAsk} />}
    </div>
  ));
  const pages = {
    home: phone ? <PhoneHome onCheck={sendToCheck} /> : <Suspense fallback={<div className="min-h-[60vh]" />}><Dashboard onCheck={sendToCheck} /></Suspense>,
    qr: <QrPage onCheck={(text) => sendToCheck({ text })} />,
    call: <CallPage />,
    returns: <ReturnsPage onAsk={sendToAsk} />,
    rescue: <RescuePage />,
    helplines: <HelplinesPage />,
    guides: <GuidesPage selected={detail} />,
    practice: <PracticePage />,
    score: <ScorePage />,
    mine: <MyChecksPage />,
    library: <Explorer />,
    phone: <PhonePage />,
    settings: <SettingsPage installer={installer} onInstall={install} />,
  };

  if (phone) {
    return (
      <MotionConfig reducedMotion="user">
        <PhoneShell page={page} menu={MENU} notice={message} kept={kept}>{pages[page]}</PhoneShell>
      </MotionConfig>
    );
  }
  if (page === "menu") return <MotionConfig reducedMotion="user"><div className="mx-auto max-w-md p-6"><MenuList page={page} /></div></MotionConfig>;

  const brand = <a href="#welcome" className="flex min-h-11 items-center gap-2 text-xl font-bold"><img src="/shield.svg" alt="" className="size-9" /> ShieldPay AI</a>;
  return (
    <MotionConfig reducedMotion="user">
      <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <nav aria-label={tr("Main menu")} className="no-print sticky top-0 hidden h-dvh overflow-y-auto border-r border-line bg-panel p-4 lg:block">
          <div className="mb-3 px-1">{brand}</div>
          <MenuList page={page} />
        </nav>

        <div className="flex min-h-dvh min-w-0 flex-col">
          <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-line bg-panel/85 px-3 py-2 backdrop-blur-xl sm:px-6">
            <div className="lg:hidden">{brand}</div>
            <p className="hidden text-lg font-bold lg:block">{tr(PAGES[page])}</p>
            <div className="flex items-center gap-2">
              {status === "working" && <span role="status" className="flex items-center gap-2 text-sm"><LoaderCircle size={17} className="animate-spin" aria-hidden /> <span className="hidden sm:inline">{tr("Translating…")}</span></span>}
              <a href="tel:1930" className="btn bg-rose px-4 text-danger hover:brightness-95"><Phone size={18} aria-hidden /> 1930</a>
            </div>
          </header>

          {message}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-6 sm:px-6 lg:pb-12 lg:pt-8">
            {kept}
            {!KEPT.includes(page) && (
              <motion.div key={page} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>{pages[page]}</motion.div>
            )}
          </main>
          <footer className="hidden border-t border-line px-6 py-4 text-sm text-soft lg:block">{tr("ShieldPay AI can make mistakes and is not a government service. If you have lost money, call 1930 or visit cybercrime.gov.in.")}</footer>
        </div>
      </div>

      <nav aria-label={tr("Quick links")} className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden">
        {BAR.map(([id, Icon, name]) => (
          <a key={id} href={`#${id}`} aria-current={page === id ? "page" : undefined} className="group flex min-h-16 min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-center text-sm font-semibold leading-tight text-soft aria-[current=page]:text-ink">
            <span className="grid h-8 w-14 place-items-center rounded-full group-aria-[current=page]:bg-brand group-aria-[current=page]:text-on-brand"><Icon size={22} aria-hidden /></span> <span className="max-w-full truncate">{tr(name)}</span>
          </a>
        ))}
        <button type="button" onClick={() => drawer.current.showModal()} className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-sm font-semibold leading-tight text-soft"><span className="grid h-8 place-items-center"><Menu size={22} aria-hidden /></span> <span className="max-w-full truncate">{tr("More")}</span></button>
      </nav>
      <dialog ref={drawer} aria-label={tr("Main menu")} onClick={(event) => event.target === drawer.current && drawer.current.close()} className="m-0 ml-auto h-dvh max-h-none w-[min(20rem,88vw)] overflow-y-auto border-l border-line p-4">
        <div className="mb-4 flex items-center justify-between">{brand}<button type="button" onClick={() => drawer.current.close()} aria-label={tr("Close")} className="grid size-11 place-items-center"><X size={24} /></button></div>
        <MenuList page={page} onPick={() => drawer.current.close()} />
      </dialog>
    </MotionConfig>
  );
}
