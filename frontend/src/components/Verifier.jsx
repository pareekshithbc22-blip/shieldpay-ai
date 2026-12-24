import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { runScan } from "../api.js";
import { useLanguage } from "../i18n.jsx";
import AgentTracker from "./AgentTracker.jsx";
import ScanForm from "./ScanForm.jsx";
import VerdictDashboard from "./VerdictDashboard.jsx";

const EMPTY = { message: "", entity: "", screenshot: null };
// Local checks can finish in milliseconds. Each step stays visible long enough to be read.
const STEP_MS = 450;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function Verifier({ incoming, onAsk }) {
  const { language, ui: t } = useLanguage();
  const [draft, setDraft] = useState(EMPTY);
  const [checked, setChecked] = useState(null);
  const [phase, setPhase] = useState("form");
  const [progress, setProgress] = useState({});
  const [steps, setSteps] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const controller = useRef(null);
  const still = useReducedMotion();

  useEffect(() => () => controller.current?.abort(), []);

  // Another page, such as the QR scanner, can hand over text to check.
  useEffect(() => {
    if (!incoming) return;
    controller.current?.abort();
    setResult(null);
    setError("");
    if (incoming.run) start({ message: incoming.text, entity: incoming.entity ?? "", screenshot: null });
    else {
      setDraft({ ...EMPTY, message: incoming.text });
      setPhase("form");
    }
  }, [incoming]);

  async function start(input) {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setChecked(input);
    setError("");
    setProgress({});
    setSteps([]);
    setPhase("running");
    window.scrollTo({ top: 0 });

    let startedAt = 0;
    const onEvent = async (event) => {
      if (event.type === "agent_done" && !still) await pause(Math.max(0, STEP_MS - (performance.now() - startedAt)));
      if (current.signal.aborted) return;
      if (event.type === "agent_start") {
        startedAt = performance.now();
        setProgress((old) => ({ ...old, [event.agent]: { state: "running" } }));
      } else if (event.type === "agent_step") {
        setSteps((old) => [...old, event.step]);
        if (!still) await pause(STEP_MS);
      } else if (event.type === "agent_done") {
        setProgress((old) => ({ ...old, [event.agent]: { state: "done", note: event.note } }));
      } else if (event.type === "error") {
        throw new Error(event.message);
      } else {
        setResult(event.result);
        setPhase("result");
      }
    };

    try {
      await runScan({ ...input, language }, onEvent, current.signal);
    } catch (problem) {
      if (current.signal.aborted) return;
      setDraft(input);
      setError(problem.message);
      setPhase("form");
    }
  }

  function reset(keep) {
    controller.current?.abort();
    setDraft(keep ? checked : EMPTY);
    setResult(null);
    setPhase("form");
    window.scrollTo({ top: 0 });
  }

  if (phase === "result") {
    return <VerdictDashboard t={t} result={result} checkedText={[checked.message, checked.entity].filter(Boolean).join("\n")} onReset={() => reset(false)} onAsk={onAsk} />;
  }
  if (phase === "running") {
    return (
      <section className="glass rounded-2xl p-6 sm:p-10">
        <h1 className="mb-8 text-3xl font-bold md:text-center">{t.checking}…</h1>
        <AgentTracker t={t} progress={progress} steps={steps} />
        <div className="mt-8 md:text-center"><button type="button" onClick={() => reset(true)} className="btn btn-plain">{t.cancel}</button></div>
      </section>
    );
  }
  return <ScanForm t={t} language={language} draft={draft} setDraft={setDraft} error={error} setError={setError} onSubmit={start} />;
}
