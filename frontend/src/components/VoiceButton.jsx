import { Mic } from "lucide-react";
import { useTr } from "../i18n.jsx";
import { useVoiceInput } from "../speech.js";

export default function VoiceButton({ label, language, onText, compact = false }) {
  const tr = useTr();
  const voice = useVoiceInput(language, onText);
  if (!voice.supported) return null;
  const listening = voice.state === "listening";
  const text = voice.state === "blocked" ? tr("Microphone blocked") : listening ? tr("Listening…") : label;
  return (
    <button type="button" onClick={voice.toggle} aria-pressed={listening} aria-label={text} title={text}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 text-base font-medium ${listening ? "animate-pulse text-danger" : "text-accent"}`}>
      <Mic size={19} aria-hidden /> {!compact && text}
    </button>
  );
}
