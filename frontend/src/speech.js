import { useCallback, useEffect, useRef, useState } from "react";

const LOCALES = Object.fromEntries(["en", "hi", "bn", "te", "mr", "ta", "gu", "ur", "kn", "or", "ml", "pa", "as"].map((id) => [id, `${id}-IN`]));
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

/** Reads text aloud with the voices installed on this device. */
export function useReadAloud(language) {
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState(() => window.speechSynthesis?.getVoices() ?? []);
  const voice = voices.find((item) => item.lang.toLowerCase().startsWith(language));
  // Without a voice for this language the text would be read as nonsense, so the button is hidden.
  const supported = Boolean(voice);

  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!speech) return undefined;
    const load = () => setVoices(speech.getVoices());
    speech.addEventListener?.("voiceschanged", load);
    return () => speech.removeEventListener?.("voiceschanged", load);
  }, []);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const toggle = useCallback((text) => {
    window.speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = LOCALES[language];
    speech.voice = voice;
    speech.rate = 0.95;
    speech.onend = () => setSpeaking(false);
    speech.onerror = () => setSpeaking(false);
    setSpeaking(true);
    return window.speechSynthesis.speak(speech);
  }, [language, speaking, voice]);

  return { supported, speaking, toggle };
}

/** Turns speech into text. Only some browsers, such as Chrome and Edge, offer this. */
export function useVoiceInput(language, onText) {
  const [state, setState] = useState("idle");
  const recogniser = useRef(null);
  const latest = useRef(onText);
  latest.current = onText;

  useEffect(() => () => recogniser.current?.abort(), []);

  function toggle() {
    if (state === "listening") return recogniser.current.stop();
    const session = new Recognition();
    recogniser.current = session;
    session.lang = LOCALES[language];
    session.onresult = (event) => latest.current(event.results[0][0].transcript);
    session.onend = () => setState((old) => (old === "blocked" ? old : "idle"));
    session.onerror = (event) => setState(event.error === "not-allowed" ? "blocked" : "idle");
    setState("listening");
    return session.start();
  }

  return { supported: Boolean(Recognition), state, toggle };
}
