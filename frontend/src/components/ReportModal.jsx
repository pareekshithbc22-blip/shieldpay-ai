import { useState } from "react";
import { reportScam } from "../api.js";
import { CATEGORIES } from "../content.js";
import Modal from "./Modal.jsx";
import { useTr } from "../i18n.jsx";

export default function ReportModal({ onClose, onSaved }) {
  const tr = useTr();
  const [form, setForm] = useState({ title: "", category: "", message: "", indicator: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (name) => (event) => setForm({ ...form, [name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      onSaved(await reportScam(form));
    } catch (problem) {
      setError(problem.message);
      setSaving(false);
    }
  }

  return (
    <Modal title={tr("Report a scam")} onClose={onClose}>
      <p className="mb-5 text-soft">{tr("Your report helps later checks spot the same trick. Phone numbers, UPI IDs and other personal details are removed before saving.")}</p>
      <form onSubmit={submit} className="grid gap-4">
        <label className="grid gap-1.5 font-semibold">{tr("Short title")}
          <input required minLength={5} maxLength={120} value={form.title} onChange={set("title")} placeholder={tr("Fake electricity officer")} className="field min-h-11 font-normal" />
        </label>
        <label className="grid gap-1.5 font-semibold">{tr("Type of scam")}
          <select required value={form.category} onChange={set("category")} className="field min-h-11 font-normal">
            <option value="" disabled>{tr("Choose a type")}</option>
            {CATEGORIES.map((name) => <option key={name} value={name}>{tr(name)}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 font-semibold">{tr("What did they say?")}
          <textarea required minLength={20} maxLength={4000} rows={5} value={form.message} onChange={set("message")} placeholder={tr("Paste the message, or describe the call")} className="field font-normal" />
        </label>
        <label className="grid gap-1.5 font-semibold">{tr("Website or app name (optional)")}
          <input maxLength={200} value={form.indicator} onChange={set("indicator")} className="field min-h-11 font-normal" />
        </label>
        {error && <p role="alert" className="text-danger">{error}</p>}
        <button type="submit" disabled={saving} className="btn btn-main">{tr(saving ? "Saving…" : "Save report")}</button>
      </form>
    </Modal>
  );
}
