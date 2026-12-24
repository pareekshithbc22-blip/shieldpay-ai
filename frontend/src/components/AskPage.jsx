import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, Bot, Landmark, LifeBuoy, LoaderCircle, Phone, SendHorizontal, ShieldAlert, Square } from "lucide-react";
import { askShieldPay } from "../api.js";
import { useLanguage } from "../i18n.jsx";
import TraceList from "./TraceList.jsx";
import VoiceButton from "./VoiceButton.jsx";

const TOPICS = [
  { icon: ShieldAlert, tint: "bg-sky", name: "Is this a scam?", questions: ["Someone from the CBI says I am under digital arrest. What do I do?", "A WhatsApp group promises 30% weekly profit. Is it real?", "I got a wedding invitation as an APK file. Can I open it?"] },
  { icon: LifeBuoy, tint: "bg-rose", name: "I need help now", questions: ["I shared my OTP with a caller. Help me.", "I sent money to a scammer by UPI. What do I do first?", "A stranger can see my screen through an app. How do I stop them?"] },
  { icon: BadgeCheck, tint: "bg-mint", name: "Check something", questions: ["Is refund.kyc@ybl a genuine UPI ID?", "A bank officer called from a mobile number. Is that normal?", "What is the official website of SBI?"] },
  { icon: Landmark, tint: "bg-sky", name: "Know the rules", questions: ["How do I check if a stock adviser is registered with SEBI?", "Can police arrest someone on a video call?", "Is it illegal to rent out my bank account?"] },
];

/** Shows **bold** and line breaks. Everything else stays plain text. */
function Reply({ text }) {
  return <p className="whitespace-pre-wrap wrap-anywhere">{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</p>;
}

export default function AskPage({ incoming }) {
  const { language, tr, ui: t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [steps, setSteps] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const controller = useRef(null);
  const bottom = useRef(null);

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => { if (incoming) setInput(incoming.text); }, [incoming]);
  useEffect(() => { if (messages.length) bottom.current?.scrollIntoView({ block: "nearest" }); }, [messages, steps, error]);

  async function send(text) {
    const question = text.trim();
    if (!question || busy) return;
    const history = [...messages, { role: "user", text: question }];
    setMessages(history);
    setInput("");
    setError("");
    setSteps([]);
    setBusy(true);
    const current = new AbortController();
    controller.current = current;
    const used = [];
    try {
      const recent = history.slice(-11).map(({ role, text: body }) => ({ role, text: body.slice(0, 4000) }));
      await askShieldPay(recent, language, (event) => {
        if (event.type === "agent_step") {
          used.push(event.step);
          setSteps([...used]);
        } else if (event.type === "error") {
          throw new Error(event.message);
        } else {
          setMessages([...history, { role: "assistant", text: event.text, steps: used }]);
        }
      }, current.signal);
    } catch (problem) {
      setMessages(messages);
      setInput(question);
      if (!current.signal.aborted) setError(problem.message);
    } finally {
      setSteps([]);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("Ask ShieldPay")}</h1>
          <p className="mt-1 max-w-lg text-soft">{tr("An AI agent that can check links, payment IDs, numbers and news while it answers.")}</p>
        </div>
      </div>

      <div role="log" aria-live="polite" className="glass grid min-h-[24rem] content-start gap-4 rounded-2xl p-4 sm:p-6">
        {messages.length === 0 && !busy && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 sm:col-span-2">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-on-brand"><Bot size={26} aria-hidden /></span>
              <p className="rounded-2xl rounded-tl-sm bg-mint px-4 py-3 leading-snug">{tr("Hello. Tell me what happened, or paste the message. I can check links, UPI IDs and phone numbers, search the news and find the real contact for you.")}</p>
            </div>
            {TOPICS.map(({ icon: Icon, tint, name, questions }) => (
              <section key={name} className={`rounded-2xl p-4 ${tint}`}>
                <h2 className="flex items-center gap-2 text-lg font-bold"><Icon size={21} aria-hidden /> {tr(name)}</h2>
                <ul className="mt-2 grid gap-1.5">
                  {questions.map((text) => <li key={text}><button type="button" onClick={() => send(tr(text))} className="min-h-11 w-full rounded-lg bg-panel px-3 py-2 text-left leading-snug transition-transform hover:translate-x-1">{tr(text)}</button></li>)}
                </ul>
              </section>
            ))}
          </div>
        )}
        {messages.map((message, index) => (
          <motion.div key={index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className={message.role === "user" ? "ml-10 justify-self-end" : "mr-4"}>
            {message.role === "user" ? (
              <p className="whitespace-pre-wrap rounded-2xl rounded-br-sm bg-action px-4 py-2.5 leading-snug text-on-action wrap-anywhere">{message.text}</p>
            ) : (
              <div className="flex gap-3">
                <Bot size={24} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                <div className="min-w-0 flex-1" lang={language}>
                  <Reply text={message.text} />
                  {message.steps.length > 0 && (
                    <details className="mt-2">
                      <summary className="py-2 font-medium text-accent">{tr("Checks made: {n}", { n: message.steps.length })}</summary>
                      <TraceList t={t} steps={message.steps} />
                    </details>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        ))}
        {busy && (
          <div className="grid gap-3">
            <p className="flex items-center gap-2.5 text-soft"><LoaderCircle size={20} className="animate-spin text-accent" aria-hidden /> {tr(steps.length ? "Looking into it…" : "Thinking…")}</p>
            <TraceList t={t} steps={steps} />
          </div>
        )}
        {error && <p role="alert" className="rounded-xl border border-danger/50 bg-danger/10 px-4 py-3">{tr(error)}</p>}
        <span ref={bottom} className="scroll-mb-44" />
      </div>

      <form onSubmit={(event) => { event.preventDefault(); send(input); }} className="sticky bottom-24 mt-4 flex items-end gap-1 rounded-2xl border border-line bg-dialog p-2 shadow-xl lg:bottom-4">
        <label htmlFor="question" className="sr-only">{tr("Your question")}</label>
        <textarea id="question" rows={2} maxLength={4000} value={input} placeholder={tr("Type your question")} onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(input); } }}
          className="min-w-0 flex-1 resize-none bg-transparent px-2.5 py-1.5 outline-none" />
        <VoiceButton compact label={t.speak} language={language} onText={(text) => setInput((old) => `${old} ${text}`.trim())} />
        {busy
          ? <button type="button" onClick={() => controller.current.abort()} aria-label={tr("Stop")} className="btn btn-plain px-3"><Square size={18} /></button>
          : <button type="submit" disabled={!input.trim()} aria-label={tr("Send")} className="btn btn-main px-3"><SendHorizontal size={20} /></button>}
      </form>
      <p className="mt-3 flex flex-wrap items-center gap-x-2 text-sm text-soft"><Phone size={15} aria-hidden /> {tr("Lost money? Don’t wait for a reply here. Call 1930 now. Never type an OTP or PIN.")}</p>
    </div>
  );
}
