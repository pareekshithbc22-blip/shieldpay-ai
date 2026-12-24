import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, ExternalLink, FileText, Phone } from "lucide-react";
import ComplaintModal from "./ComplaintModal.jsx";
import { useTr } from "../i18n.jsx";

const KEY = "shieldpay-rescue";
const EMPTY = { shared: ["money"], done: [], amount: "", when: "", reference: "" };
const SHARED = [
  ["money", "I sent money by UPI or bank transfer"], ["card", "I gave my card details"], ["otp", "I shared an OTP, PIN or password"],
  ["app", "I installed an app or shared my screen"], ["id", "I sent Aadhaar, PAN or other documents"], ["crypto", "I paid in crypto"], ["account", "I let them use my bank account"],
];
// Order matters: the first steps are the ones where minutes count.
const STEPS = [
  { id: "offline", needs: ["app"], title: "Turn off mobile data and Wi-Fi", text: "This cuts off anyone who is watching or controlling the phone. Use a different phone for the next steps." },
  { id: "1930", title: "Call 1930", text: "This is the national cybercrime helpline. Give the amount, time, transaction ID (UTR) and the account or UPI ID you paid. Write down the complaint number.", action: { href: "tel:1930", label: "Call 1930" } },
  { id: "bank", title: "Call your bank’s fraud desk", text: "Use the number on your card or the bank’s own website. Report the transaction, and ask them to block UPI, cards and net banking if your details were exposed. Ask for a written reference." },
  { id: "card", needs: ["card"], title: "Block the card", text: "Do it in your bank’s app or by phone. Ask for a new card number and dispute any payment that was not yours." },
  { id: "passwords", needs: ["otp", "app"], title: "Change your PIN and passwords", text: "Use a phone or computer the scammer never touched. Start with net banking, UPI PIN and email." },
  { id: "report", title: "File the complaint at cybercrime.gov.in", text: "Do this even if you called 1930. Attach screenshots and your bank statement.", action: { href: "https://cybercrime.gov.in", label: "Open the portal" } },
  { id: "evidence", title: "Save the evidence", text: "Take screenshots of chats, numbers, payment receipts and websites. Do not delete the conversation, even if it is embarrassing." },
  { id: "crypto", needs: ["crypto"], title: "Tell the crypto exchange", text: "Send them the wallet address and transaction hash and ask them to freeze the receiving account." },
  { id: "app", needs: ["app"], title: "Remove the app", text: "Take a screenshot of its name first. Uninstall it. If it will not go, back up your photos and reset the phone." },
  { id: "id", needs: ["id"], title: "Protect your identity", text: "Lock Aadhaar biometrics on the official UIDAI site or app, check your credit report for unknown loans, and check mobile connections in your name on Sanchar Saathi.", action: { href: "https://sancharsaathi.gov.in", label: "Open Sanchar Saathi" } },
  { id: "account", needs: ["account"], title: "Stop using that account and get legal advice", text: "Do not move, withdraw or return any of the money yourself. Tell your bank and the police what happened. A lawyer can guide you, because account holders can be questioned." },
  { id: "second", title: "Ignore anyone who offers to recover your money for a fee", text: "Scammers sell lists of victims. “Recovery agents” who ask for payment are often the same people coming back." },
];
const CONTACTS = [
  ["1930", "Report money lost to cyber fraud", "tel:1930"],
  ["cybercrime.gov.in", "File and track a complaint", "https://cybercrime.gov.in"],
  ["Sanchar Saathi", "Report a scam call, SMS or WhatsApp message", "https://sancharsaathi.gov.in"],
  ["SEBI Check", "Verify a broker’s UPI ID or bank account", "https://siportal.sebi.gov.in/intermediary/sebi-check"],
  ["RBI Sachet", "Report an illegal deposit scheme", "https://sachet.rbi.org.in"],
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved && Array.isArray(saved.shared) && Array.isArray(saved.done) ? { ...EMPTY, ...saved } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function elapsed(when, now, tr) {
  const minutes = Math.floor((now - new Date(when).getTime()) / 60_000);
  if (!when || Number.isNaN(minutes) || minutes < 0) return null;
  if (minutes < 60) return tr("{n} minutes ago", { n: minutes });
  if (minutes < 48 * 60) return tr("{h} hours {n} minutes ago", { h: Math.floor(minutes / 60), n: minutes % 60 });
  return tr("{n} days ago", { n: Math.floor(minutes / 1440) });
}

function complaintText({ shared, amount, when, reference }) {
  const blank = "____________________";
  const what = SHARED.filter(([id]) => shared.includes(id)).map(([, text]) => `- ${text}`).join("\n") || `- ${blank}`;
  return `To: The Cyber Crime Cell
Subject: Complaint about online financial fraud

COMPLAINANT
Name: ${blank}
Mobile: ${blank}
Address: ${blank}

WHAT HAPPENED
${blank}
${what}

PAYMENT DETAILS
Amount: ${amount ? `Rs ${amount}` : blank}
Date and time: ${when ? new Date(when).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : blank}
Transaction ID / UTR: ${reference || blank}
Bank or UPI app used: ${blank}
Paid to (UPI ID, account or wallet): ${blank}

SUSPECT DETAILS
Phone numbers, links, names used: ${blank}

1930 complaint number: ${blank}
Bank complaint reference: ${blank}

I request you to register this complaint, freeze the beneficiary account and investigate.
Screenshots and transaction records are attached.`;
}

export default function RescuePage() {
  const tr = useTr();
  const [state, setState] = useState(load);
  const [now, setNow] = useState(Date.now);
  const [draftOpen, setDraftOpen] = useState(false);
  const steps = STEPS.filter((step) => !step.needs || step.needs.some((need) => state.shared.includes(need)));
  const done = steps.filter((step) => state.done.includes(step.id)).length;
  const next = steps.find((step) => !state.done.includes(step.id));
  const ago = elapsed(state.when, now, tr);
  const flip = (list, id) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage can be blocked. The plan still works until the page closes.
    }
  }, [state]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div>
      <section className="grid items-center gap-6 rounded-3xl border-2 border-danger bg-danger/12 p-6 sm:p-9 md:grid-cols-[1fr_auto]">
        <div>
          <h1 className="text-3xl leading-[1.12] sm:text-[2.3rem]">{tr("Call 1930 first. Then follow this plan.")}</h1>
          <p className="mt-3 max-w-xl text-lg leading-snug">{tr("This was done to you by professionals. It is not your fault. Report it even if hours or days have passed: sooner is better, but late is far better than never.")}</p>
        </div>
        <a href="tel:1930" className="btn min-h-16 bg-danger px-8 text-2xl font-bold text-page hover:brightness-110"><Phone size={26} aria-hidden /> 1930</a>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="grid content-start gap-6 lg:content-stretch">
          <fieldset className="glass rounded-2xl p-5">
            <legend className="float-left mb-3 w-full text-xl font-semibold">{tr("What happened?")}</legend>
            <div className="clear-both grid gap-1">
              {SHARED.map(([id, text]) => (
                <label key={id} className="flex min-h-11 cursor-pointer items-center gap-3 leading-snug">
                  <input type="checkbox" checked={state.shared.includes(id)} onChange={() => setState({ ...state, shared: flip(state.shared, id) })} className="size-5 shrink-0 accent-[var(--action)]" /> {tr(text)}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="glass grid gap-4 rounded-2xl p-5">
            <h2 className="text-xl font-semibold leading-tight">{tr("Payment details")}</h2>
            <label className="grid gap-1.5 font-medium">{tr("When did you pay?")}{ago && <span className="font-normal text-soft">{ago}</span>}
              <input type="datetime-local" value={state.when} onChange={(event) => { setNow(Date.now()); setState({ ...state, when: event.target.value }); }} className="field min-h-11" /></label>
            <label className="grid gap-1.5 font-medium">{tr("Amount in rupees")}<input inputMode="decimal" maxLength={15} value={state.amount} onChange={(event) => setState({ ...state, amount: event.target.value.replace(/[^\d.,]/g, "") })} className="field min-h-11" /></label>
            <label className="grid gap-1.5 font-medium">{tr("Transaction ID (UTR)")}<input maxLength={40} value={state.reference} autoComplete="off" onChange={(event) => setState({ ...state, reference: event.target.value })} className="field min-h-11" /></label>
            <button type="button" onClick={() => setDraftOpen(true)} className="btn btn-main"><FileText size={19} aria-hidden /> {tr("Write my complaint")}</button>
            <p className="text-sm leading-snug text-soft">{tr("Saved only in this browser.")} <button type="button" onClick={() => setState(EMPTY)} className="py-1 font-medium text-accent underline underline-offset-4">{tr("Clear everything")}</button></p>
          </div>
        </div>

        <section aria-labelledby="plan" className="flex flex-col">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="plan" className="text-2xl font-semibold">{tr("Your rescue plan")}</h2>
            <span role="status" className="tabular-nums text-soft">{tr("{done} of {total} done", { done, total: steps.length })}</span>
          </div>
          <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-full bg-raised"><motion.div className="h-full rounded-full bg-safe" initial={false} animate={{ width: `${(done / steps.length) * 100}%` }} /></div>
          <ol className="mt-5 grid flex-1 gap-3">
            {steps.map((step) => {
              const checked = state.done.includes(step.id);
              const outside = step.action?.href.startsWith("https");
              return (
                <motion.li layout="position" key={step.id} className={`flex gap-4 rounded-xl border p-4 ${step === next ? "border-accent bg-action/20" : "border-line bg-raised"}`}>
                  <button type="button" role="checkbox" aria-checked={checked} aria-label={`${tr("Done")}: ${tr(step.title)}`} onClick={() => setState({ ...state, done: flip(state.done, step.id) })} className="-m-2 grid size-12 shrink-0 place-items-center">
                    <span className={`grid size-8 place-items-center rounded-full border-2 ${checked ? "border-safe bg-safe text-page" : "border-soft"}`}>{checked && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={20} strokeWidth={3.5} aria-hidden /></motion.span>}</span>
                  </button>
                  <div className={checked ? "opacity-70" : ""}>
                    <h3 className={`text-lg font-semibold leading-snug ${checked ? "line-through" : ""}`}>{tr(step.title)}</h3>
                    <p className="mt-0.5 leading-snug text-soft">{tr(step.text)}</p>
                    {step.action && <a href={step.action.href} {...(outside && { target: "_blank", rel: "noopener noreferrer" })} className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent underline underline-offset-4">{tr(step.action.label)} {outside && <ExternalLink size={15} aria-label={tr("opens in a new tab")} />}</a>}
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </section>
      </div>

      <section aria-labelledby="contacts" className="mt-12">
        <h2 id="contacts" className="text-2xl font-semibold">{tr("Official places to get help")}</h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {CONTACTS.map(([name, use, href]) => (
            <li key={name}><a href={href} {...(href.startsWith("https") && { target: "_blank", rel: "noopener noreferrer" })} className="flex min-h-14 flex-wrap items-center justify-between gap-x-6 py-2.5 hover:text-accent"><span className="font-semibold">{name}</span><span className="text-soft">{tr(use)}</span></a></li>
          ))}
        </ul>
      </section>
      {draftOpen && <ComplaintModal draft={complaintText(state)} onClose={() => setDraftOpen(false)} />}
    </div>
  );
}
