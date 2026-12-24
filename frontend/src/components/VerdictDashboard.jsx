import { useEffect, useRef, useState } from "react";
import { FileText, Info, MessageCircle, Phone, Printer, RotateCcw, Users, Volume2, VolumeX } from "lucide-react";
import { UI, VERDICTS } from "../content.js";
import { useTr } from "../i18n.jsx";
import ComplaintModal from "./ComplaintModal.jsx";
import EvidenceSection from "./EvidenceSection.jsx";
import RiskGauge from "./RiskGauge.jsx";
import TraceList from "./TraceList.jsx";
import { useReadAloud } from "../speech.js";

export default function VerdictDashboard({ t, result, checkedText, onReset, onAsk }) {
  const tr = useTr();
  const [complaintOpen, setComplaintOpen] = useState(false);
  const heading = useRef(null);
  const { color, text } = VERDICTS[result.verdict];
  const highRisk = result.verdict === "HIGH_RISK_SCAM";

  const reader = useReadAloud(result.language);
  const verdictText = t.verdicts[result.verdict];
  // Links are removed so that nobody taps one in the forwarded message.
  const quoted = checkedText.replace(/\S+:\/\/\S+|\S+\.apk\b/gi, "[link removed]").slice(0, 400);
  const shareText = `${verdictText} (${t.risk}: ${result.risk_score}/100)\n\n${result.summary}\n\n"${quoted}"\n\nShieldPay AI. 1930 | cybercrime.gov.in`;

  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <div className="grid gap-8" lang={result.language}>
      <section className="rounded-3xl border-2 p-5 sm:p-8" style={{ borderColor: color, background: `color-mix(in srgb, ${color} 11%, var(--panel))` }}>
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-10">
          <RiskGauge score={result.risk_score} color={color} label={t.risk} unit={t.outOf} />
          <div className="min-w-0 flex-1">
            <h1 ref={heading} tabIndex={-1} className={`text-center text-3xl leading-[1.12] outline-none md:text-left lg:text-4xl ${text}`}>{t.verdicts[result.verdict]}</h1>
            {result.verdict !== "SAFE" && <p className="mt-2 text-center font-semibold md:text-left">{tr(result.scam_category)}</p>}
            <p className="mt-3 text-lg leading-normal">{result.summary}</p>
            <h2 className="mt-5 text-xl font-semibold">{t.why}</h2>
            <ul className="mt-2 grid list-disc gap-1.5 pl-5">
              {result.why.map((reason) => <li key={reason} className="leading-snug marker:text-soft">{result.mode === "local" && !UI[result.language] ? tr(reason) : reason}</li>)}
            </ul>
            <div className="no-print mt-6 flex flex-wrap gap-2.5">
              {reader.supported && (
                <button type="button" onClick={() => reader.toggle([verdictText, result.summary, ...result.why, t.next, ...result.action_steps].join(". "))} className="btn btn-plain">
                  {reader.speaking ? <VolumeX size={19} aria-hidden /> : <Volume2 size={19} aria-hidden />} {reader.speaking ? t.stop : t.listen}
                </button>
              )}
              <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer" className="btn btn-plain"><Users size={19} aria-hidden /> {t.share}</a>
              <button type="button" onClick={() => onAsk(`I checked this message and ShieldPay said "${UI.en.verdicts[result.verdict]}" (${result.risk_score}/100): "${checkedText.slice(0, 1500)}"\n\nWhat should I do next?`)} className="btn btn-plain"><MessageCircle size={19} aria-hidden /> {t.ask}</button>
              <button type="button" onClick={() => window.print()} className="btn btn-plain"><Printer size={19} aria-hidden /> {t.save}</button>
            </div>
          </div>
        </div>
      </section>

      {(result.mode === "local" || result.notices.length > 0) && (
        <div className="flex gap-3 rounded-xl border border-line bg-raised px-4 py-3 text-soft">
          <Info size={20} className="mt-0.5 shrink-0" aria-hidden />
          <ul className="grid gap-1">
            {result.mode === "local" && <li>{t.local}</li>}
            {result.notices.map((notice) => <li key={notice}>{tr(notice)}</li>)}
          </ul>
        </div>
      )}

      {/* Two boxes of the same height, then the long lists at full width, so no side ends early. */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="next-title" className="glass rounded-2xl p-5 sm:p-6">
          <h2 id="next-title" className="mb-4 text-2xl font-semibold">{t.next}</h2>
          <ol className="grid list-decimal gap-3 pl-6 marker:font-bold marker:text-soft">
            {result.action_steps.map((step) => <li key={step} className="pl-1 leading-snug">{step}</li>)}
          </ol>
        </section>
        <section aria-label={t.messageLabel} className="glass flex flex-col gap-5 rounded-2xl p-5 sm:p-6">
          {checkedText && <blockquote className="max-h-52 flex-1 overflow-y-auto rounded-xl bg-raised p-4 leading-snug wrap-anywhere">{checkedText}</blockquote>}
          <div className="no-print mt-auto grid gap-3">
            {highRisk && (
              <>
                <button type="button" onClick={() => setComplaintOpen(true)} className="btn btn-main"><FileText size={19} aria-hidden /> {t.complaint}</button>
                <a href="tel:1930" className="btn border-2 border-danger hover:bg-danger/10"><Phone size={18} aria-hidden /> {t.call}</a>
              </>
            )}
            <button type="button" onClick={onReset} className="btn btn-plain"><RotateCcw size={18} aria-hidden /> {t.another}</button>
          </div>
        </section>
      </div>
      {result.trace.length > 0 && (
        <section aria-labelledby="trace-title">
          <h2 id="trace-title" className="mb-3 text-2xl font-semibold">{t.trace}</h2>
          <TraceList t={t} steps={result.trace} wide />
        </section>
      )}
      <EvidenceSection t={t} result={result} />
      {complaintOpen && <ComplaintModal draft={result.complaint_draft} onClose={() => setComplaintOpen(false)} />}
    </div>
  );
}
