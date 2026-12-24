import { useEffect, useState } from "react";
import { ExternalLink, MonitorSmartphone, Phone, Smartphone } from "lucide-react";
import { getPhone, getScams, getStats } from "../api.js";
import { LANGUAGES, savedValue, saveValue, useLanguage, useTr } from "../i18n.jsx";
import WeekChart from "./WeekChart.jsx";
import { Record } from "./Explorer.jsx";

const HELP = [
  { name: "1930", use: "Cyber fraud helpline. Call as soon as money has left your account.", href: "tel:1930", tint: "bg-rose", big: true },
  { name: "112", use: "Emergency number, if you or your family are in danger.", href: "tel:112", tint: "bg-rose", big: true },
  { name: "cybercrime.gov.in", use: "File a cybercrime complaint and track it.", href: "https://cybercrime.gov.in", tint: "bg-sky" },
  { name: "Sanchar Saathi", use: "Report scam calls and messages, block a lost phone, and check connections in your name.", href: "https://sancharsaathi.gov.in", tint: "bg-mint" },
  { name: "SEBI Check", use: "Verify the UPI ID or bank account of a broker or mutual fund.", href: "https://siportal.sebi.gov.in/intermediary/sebi-check", tint: "bg-lilac" },
  { name: "RBI Sachet", use: "Report illegal deposit and Ponzi schemes.", href: "https://sachet.rbi.org.in", tint: "bg-sunny" },
  { name: "RBI complaints", use: "Complain if your bank does not solve your problem.", href: "https://cms.rbi.org.in", tint: "bg-sky" },
  { name: "UIDAI", use: "Lock or unlock Aadhaar biometrics.", href: "https://uidai.gov.in", tint: "bg-mint" },
];

export function HelplinesPage() {
  const tr = useTr();
  return (
    <div>
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("Official help")}</h1>
      <p className="mt-2 max-w-2xl text-lg text-soft">{tr("Use these numbers and sites, not ones from a message or a search advertisement.")}</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {HELP.map(({ name, use, href, tint, big }) => {
          const site = href.startsWith("https");
          return (
            <li key={name} className={big ? "xl:first:col-span-2" : ""}>
              <a href={href} {...(site && { target: "_blank", rel: "noopener noreferrer" })} className={`flex h-full min-h-40 flex-col justify-between gap-4 rounded-2xl p-6 transition-transform hover:-translate-y-1 ${tint}`}>
                <span className="flex items-start justify-between gap-3"><span className={big ? "display text-6xl leading-none" : "text-2xl font-bold leading-tight wrap-anywhere"}>{name}</span>{site ? <ExternalLink size={22} aria-label={tr("opens in a new tab")} /> : <Phone size={28} aria-hidden />}</span>
                <span className="text-lg leading-snug">{tr(use)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function MyChecksPage() {
  const tr = useTr();
  const [items, setItems] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    getScams({ source: "scan", page_size: 50 }).then((page) => setItems(page.items)).catch((problem) => setError(problem.message));
    getStats().then(setStats).catch(() => undefined);
  }, []);
  return (
    <div>
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("My checks")}</h1>
      <p className="mt-2 max-w-2xl text-lg text-soft">{tr("The latest 50 checks run on this computer. Names, numbers and IDs are removed.")}</p>
      {error && <p role="alert" className="mt-6 rounded-xl border border-danger/50 bg-danger/10 px-4 py-3">{tr(error)}</p>}
      {stats && (
        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="max-md:hidden"><WeekChart days={stats.last_days} /></div>
          <dl className="grid grid-cols-3 gap-3 lg:grid-cols-1">
            {[["High risk", stats.by_verdict.HIGH_RISK_SCAM, "bg-rose"], ["Suspicious", stats.by_verdict.SUSPICIOUS, "bg-sunny"], ["Safe", stats.by_verdict.SAFE, "bg-mint"]].map(([label, value, tint]) => (
              <div key={label} className={`flex flex-col justify-between rounded-2xl p-4 max-md:p-3 lg:flex-row lg:items-center ${tint}`}><dt className="font-semibold">{tr(label)}</dt><dd className="display text-3xl">{value}</dd></div>
            ))}
          </dl>
        </div>
      )}
      {items?.length === 0 && <div className="mt-6 rounded-2xl bg-sky p-8 text-center"><p className="text-xl font-bold">{tr("You have not checked anything yet")}</p><a href="#check" className="btn btn-main mt-4">{tr("Check a message")}</a></div>}
      {items && <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((record) => <Record key={record.id} record={record} />)}</ul>}
    </div>
  );
}

const LOOKS = [["emerald", "Emerald", "#0b3b2c", "#16b978", "#d6f79a"], ["ocean", "Ocean", "#0c3350", "#1f9fd6", "#b5f0ee"], ["plum", "Plum", "#35164a", "#a05be0", "#ffd3e6"], ["night", "Night", "#0c1512", "#1b5a45", "#7fe3b4"]];
const SIZES = [["normal", "Normal", "text-lg"], ["large", "Large", "text-xl"], ["largest", "Largest", "text-2xl"]];

export function SettingsPage({ installer, onInstall }) {
  const { language, setLanguage, tr } = useLanguage();
  const [look, setLook] = useState(() => { const saved = savedValue("shieldpay-look", "emerald"); return LOOKS.some(([id]) => id === saved) ? saved : "emerald"; });
  const [size, setSize] = useState(() => savedValue("shieldpay-text", "normal"));
  const choose = (name, key, setter) => (value) => {
    document.documentElement.dataset[name] = value;
    saveValue(key, value);
    setter(value);
  };
  const pickLook = choose("look", "shieldpay-look", setLook);
  const pickSize = choose("text", "shieldpay-text", setSize);
  const box = "rounded-2xl border-2 bg-panel p-3 text-left font-semibold aria-pressed:border-action aria-pressed:bg-mint border-line";
  return (
    <div className="grid gap-9">
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("Settings")}</h1>
      <section aria-labelledby="colours">
        <h2 id="colours" className="text-xl font-bold">{tr("Colours")}</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {LOOKS.map(([id, name, ...colours]) => (
            <button key={id} type="button" aria-pressed={look === id} onClick={() => pickLook(id)} className={box}>
              <span aria-hidden className="mb-3 flex h-20 overflow-hidden rounded-xl">{colours.map((colour, i) => <i key={colour} style={{ background: colour, flex: 3 - i }} />)}</span>{tr(name)}
            </button>
          ))}
        </div>
      </section>
      <section aria-labelledby="size">
        <h2 id="size" className="text-xl font-bold">{tr("Text size")}</h2>
        <div className="mt-3 grid grid-cols-3 gap-3 sm:max-w-lg">{SIZES.map(([id, name, style]) => <button key={id} type="button" aria-pressed={size === id} onClick={() => pickSize(id)} className={`${box} min-h-16 !text-center ${style}`}>{tr(name)}</button>)}</div>
      </section>
      <section aria-labelledby="lang">
        <h2 id="lang" className="text-xl font-bold">{tr("Language")}</h2>
        <p className="mt-1 max-w-2xl leading-snug text-soft">{tr("English, Hindi and Kannada are built in for checks and results. Gemini translates the rest of the app the first time you open a page, so it can contain mistakes.")}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{LANGUAGES.map(({ id, label, name }) => <button key={id} type="button" aria-pressed={language === id} onClick={() => setLanguage(id)} className={box}><span lang={id} className="block text-2xl leading-snug">{label}</span><span className="text-sm font-normal text-soft">{name}</span></button>)}</div>
      </section>
      {installer && <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-mint p-6"><div><h2 className="text-xl font-bold">{tr("Install the app")}</h2><p className="leading-snug">{tr("Open ShieldPay AI from its own icon, in its own window.")}</p></div><button type="button" onClick={onInstall} className="btn bg-brand text-on-brand">{tr("Install")}</button></section>}
    </div>
  );
}

export function PhonePage() {
  const tr = useTr();
  const [phone, setPhone] = useState(null);
  useEffect(() => { getPhone().then(setPhone).catch(() => setPhone({ enabled: false })); }, []);
  const steps = phone?.enabled
    ? ["Connect your phone to the same Wi-Fi as this computer.", "Open the phone’s camera and point it at the code.", "Tap the link. If Windows asks, allow access on private networks.", "In the phone’s browser menu, choose “Add to Home screen”."]
    : ["Close the ShieldPay window on this computer.", "In the project folder, double-click START-PHONE.bat.", "Come back to this page and scan the code that appears."];
  const works = [["All checks, Ask AI, guides and the rescue plan", true], ["Uploading a photo of a QR code or a screenshot", true], ["Icon on the home screen", true], ["Live camera, voice typing and full app install", false]];
  return (
    <div>
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("Use it on your phone")}</h1>
      <p className="mt-2 max-w-2xl text-lg text-soft">{tr("The same app fits a phone screen. This computer must stay on while the phone uses it.")}</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section className="rounded-3xl mesh p-6 sm:p-8">
          {phone?.enabled ? <><img src={phone.qr} alt={tr("QR code that opens ShieldPay AI on your phone")} className="w-60 rounded-2xl" /><p className="mt-3 text-xl font-bold wrap-anywhere">{phone.url}</p></> : <MonitorSmartphone size={72} strokeWidth={1.4} className="text-sun" aria-hidden />}
          <ol className="mt-6 grid gap-4 text-lg leading-snug">{steps.map((step, index) => <li key={step} className="flex gap-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-sun font-bold text-on-sun">{index + 1}</span> {tr(step)}</li>)}</ol>
        </section>
        <section className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-mint p-6 max-md:hidden">
            <div className="min-w-52 flex-1"><h2 className="text-xl font-bold">{tr("See the phone app here")}</h2><p className="mt-1 leading-snug">{tr("Opens the phone version in a small window on this computer. No phone needed.")}</p></div>
            <button type="button" onClick={() => window.open("/#welcome", "shieldpay-phone", "popup,width=412,height=860,left=80,top=40")} className="btn btn-main"><Smartphone size={19} aria-hidden /> {tr("Open phone preview")}</button>
          </div>
          <div className="glass rounded-2xl p-6">
            <h2 className="text-xl font-bold">{tr("What works over Wi-Fi")}</h2>
            <ul className="mt-3 grid gap-3">{works.map(([text, yes]) => <li key={text} className="flex items-start justify-between gap-4 leading-snug">{tr(text)} <strong className={yes ? "text-safe" : "text-warn"}>{tr(yes ? "Works" : "Needs https")}</strong></li>)}</ul>
            <p className="mt-4 leading-snug text-soft">{tr("Phone browsers allow the camera, microphone and full install only on a secure https address. That needs the app to be put online.")}</p>
          </div>
          <div className="rounded-2xl bg-sunny p-6 leading-snug"><strong>{tr("Use your home Wi-Fi only.")}</strong> {tr("While this is on, anyone on the same network can open the app and use your Gemini limit. Do not turn it on in a college, café or office network.")}</div>
        </section>
      </div>
    </div>
  );
}
