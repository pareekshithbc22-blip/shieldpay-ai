import { useEffect, useRef, useState } from "react";
import { ImageUp, ShieldCheck, Trash2, TriangleAlert } from "lucide-react";
import { useTr } from "../i18n.jsx";
import { ScoreGuide } from "./Extras.jsx";
import VoiceButton from "./VoiceButton.jsx";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 8 * 1024 * 1024;

export default function ScanForm({ t, language, draft, setDraft, error, setError, onSubmit }) {
  const tr = useTr();
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInput = useRef(null);
  const { message, entity, screenshot } = draft;

  useEffect(() => {
    if (!screenshot) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(screenshot);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [screenshot]);

  function addImage(file) {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return setError("This file type is not supported. Use a PNG, JPG or WebP screenshot.");
    if (file.size > MAX_BYTES) return setError("This image is larger than 8 MB. Crop it or take a new screenshot.");
    setError("");
    setDraft({ ...draft, screenshot: file });
  }

  function handlePaste(event) {
    const file = [...event.clipboardData.files].find((item) => item.type.startsWith("image/"));
    if (file) {
      event.preventDefault();
      addImage(file);
    }
  }

  function submit(event) {
    event.preventDefault();
    if (!message.trim() && !entity.trim() && !screenshot) return setError("Paste a message, enter a name or number, or add a screenshot.");
    onSubmit(draft);
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div>
      <div className="mb-6">
        <h1 className="text-3xl leading-[1.12] sm:text-[2.3rem]">{t.headline}</h1>
        <p className="mt-2 max-w-2xl text-lg text-soft">{t.intro}</p>
      </div>

      <form onSubmit={submit} onPaste={handlePaste} noValidate className="glass rounded-2xl p-4 shadow-xl sm:p-6">
        <div className="mb-1.5 flex min-h-11 items-center justify-between gap-3">
          <label htmlFor="message" className="font-semibold">{t.messageLabel}</label>
          <VoiceButton label={t.speak} language={language} onText={(text) => setDraft((old) => ({ ...old, message: `${old.message} ${text}`.trim() }))} />
        </div>
        <textarea
          id="message" rows={5} maxLength={8000} value={message} placeholder={t.messagePlaceholder}
          onChange={(event) => setDraft({ ...draft, message: event.target.value })}
          className="field resize-y"
        />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="entity" className="mb-1.5 block font-semibold">{t.entityLabel}</label>
            <input
              id="entity" type="text" maxLength={200} value={entity} placeholder={t.entityPlaceholder} autoComplete="off"
              onChange={(event) => setDraft({ ...draft, entity: event.target.value })}
              className="field min-h-11"
            />
            <ul className="mt-4 flex flex-wrap gap-2 text-sm font-medium">
              {["WhatsApp", "SMS", "Email", "Telegram", "UPI ID", "Website"].map((name) => <li key={name} className="rounded-full bg-sky px-3 py-1">{tr(name)}</li>)}
            </ul>
          </div>

          <div
            onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => { event.preventDefault(); setDragging(false); addImage(event.dataTransfer.files[0]); }}
            className={`relative min-h-40 overflow-hidden rounded-[0.625rem] border-2 border-dashed transition-colors ${dragging ? "border-action bg-action/10" : "border-line bg-raised"}`}
          >
            <input ref={fileInput} type="file" accept={IMAGE_TYPES.join(",")} className="hidden"
              onChange={(event) => { addImage(event.target.files[0]); event.target.value = ""; }} />
            {preview ? (
              <>
                <img src={preview} alt="Screenshot to be checked" className="absolute inset-0 size-full object-contain p-2" />
                <button type="button" onClick={() => setDraft({ ...draft, screenshot: null })} aria-label={t.remove} title={t.remove}
                  className="absolute right-2 top-2 grid size-11 place-items-center rounded-lg border border-line bg-page text-ink hover:text-danger">
                  <Trash2 size={18} />
                </button>
              </>
            ) : (
              <button type="button" onClick={() => fileInput.current.click()} className="flex size-full min-h-40 flex-col items-center justify-center gap-1.5 p-4 text-center">
                <ImageUp size={28} className="text-accent" aria-hidden />
                <span className="font-semibold">{t.shot}</span>
                <span className="text-sm leading-snug text-soft">{t.shotHint}</span>
              </button>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-4 flex gap-2.5 rounded-[0.625rem] border border-danger/50 bg-danger/10 px-3.5 py-2.5">
            <TriangleAlert size={20} className="mt-0.5 shrink-0 text-danger" aria-hidden /> {tr(error)}
          </p>
        )}

        <button type="submit" className="btn mt-5 w-full btn-main text-lg">
          <ShieldCheck size={21} aria-hidden /> {t.check}
        </button>
        <p className="mt-3 text-sm leading-snug text-soft">{t.privacy}</p>
      </form>

      </div>
      <ScoreGuide />
    </div>
  );
}
