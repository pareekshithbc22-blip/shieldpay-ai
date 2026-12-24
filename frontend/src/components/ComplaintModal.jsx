import { useRef, useState } from "react";
import { Check, Copy, ExternalLink, Phone } from "lucide-react";
import Modal from "./Modal.jsx";
import { useTr } from "../i18n.jsx";

export default function ComplaintModal({ draft, onClose }) {
  const tr = useTr();
  const [text, setText] = useState(draft);
  const [status, setStatus] = useState("");
  const area = useRef(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      area.current.select();
      setStatus("manual");
    }
  }

  return (
    <Modal title={tr("Cybercrime complaint draft")} onClose={onClose}>
      <p className="mb-4 text-soft">{tr("Fill in the blanks and check every detail. If money has already left your account, call 1930 first and file this afterwards.")}</p>
      <label htmlFor="complaint" className="sr-only">{tr("Complaint text")}</label>
      <textarea ref={area} id="complaint" rows={15} value={text} onChange={(event) => { setText(event.target.value); setStatus(""); }} className="field resize-y text-base leading-relaxed" />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={copy} className="btn flex-1 btn-main">
          {status === "copied" ? <Check size={19} aria-hidden /> : <Copy size={19} aria-hidden />} {tr(status === "copied" ? "Copied" : "Copy complaint")}
        </button>
        <a href="tel:1930" className="btn btn-plain"><Phone size={18} aria-hidden /> {tr("Call 1930")}</a>
        <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="btn btn-plain">
          cybercrime.gov.in <ExternalLink size={16} aria-label={tr("opens in a new tab")} />
        </a>
      </div>
      <p role="status" className="mt-2 min-h-6 text-sm text-soft">{status === "manual" && tr("Copying was blocked. The text is selected, so press Ctrl+C or Cmd+C.")}</p>
    </Modal>
  );
}
