import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { translateTexts } from "./api.js";
import { UI, VERDICT_WORDS } from "./content.js";

export const LANGUAGES = [
  { id: "en", label: "English", name: "English" }, { id: "hi", label: "हिन्दी", name: "Hindi" }, { id: "bn", label: "বাংলা", name: "Bengali" },
  { id: "te", label: "తెలుగు", name: "Telugu" }, { id: "mr", label: "मराठी", name: "Marathi" }, { id: "ta", label: "தமிழ்", name: "Tamil" },
  { id: "gu", label: "ગુજરાતી", name: "Gujarati" }, { id: "ur", label: "اردو", name: "Urdu" }, { id: "kn", label: "ಕನ್ನಡ", name: "Kannada" },
  { id: "or", label: "ଓଡ଼ିଆ", name: "Odia" }, { id: "ml", label: "മലയാളം", name: "Malayalam" }, { id: "pa", label: "ਪੰਜਾਬੀ", name: "Punjabi" },
  { id: "as", label: "অসমীয়া", name: "Assamese" },
];
const STORE = "shieldpay-words-";
const CHOICE = "shieldpay-language";
const RETRY_MS = 60_000;
const Context = createContext(null);

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked or full. Everything still works until the page closes.
  }
}

/** Pairs every English phrase in one tree with the phrase at the same place in another. */
function pair(english, other, into) {
  if (typeof english === "string") into[english] = other;
  else for (const key of Object.keys(english)) if (other?.[key] !== undefined) pair(english[key], other[key], into);
  return into;
}
const mapWords = (node, tr) => (typeof node === "string" ? tr(node)
  : Array.isArray(node) ? node.map((item) => mapWords(item, tr))
  : Object.fromEntries(Object.entries(node).map(([key, value]) => [key, mapWords(value, tr)])));

/** Words that ship with the app. Everything else is translated by Gemini and then remembered. */
function builtIn(language) {
  if (language === "en") return {};
  const words = UI[language] ? pair(UI.en, UI[language], {}) : {};
  if (VERDICT_WORDS[language]) Object.keys(UI.en.verdicts).forEach((id, i) => { words[UI.en.verdicts[id]] = VERDICT_WORDS[language][i]; });
  return words;
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = read(CHOICE, "en");
    return LANGUAGES.some(({ id }) => id === saved) ? saved : "en";
  });
  const [words, setWords] = useState(() => ({ ...read(STORE + language, {}), ...builtIn(language) }));
  const [status, setStatus] = useState("idle");
  const queue = useRef(new Set());
  const failed = useRef(new Set());
  const timer = useRef(null);
  const busy = useRef(false);
  const pausedUntil = useRef(0);
  const current = useRef(language);

  const setLanguage = useCallback((next) => {
    current.current = next;
    queue.current.clear();
    failed.current.clear();
    pausedUntil.current = 0;
    write(CHOICE, next);
    setWords({ ...read(STORE + next, {}), ...builtIn(next) });
    setLanguageState(next);
    setStatus("idle");
  }, []);

  useEffect(() => { document.documentElement.lang = language; }, [language]);

  const flush = useCallback(async () => {
    if (busy.current || !queue.current.size || Date.now() < pausedUntil.current) return;
    const target = current.current;
    const batch = [...queue.current].slice(0, 30);
    batch.forEach((text) => queue.current.delete(text));
    busy.current = true;
    setStatus("working");
    try {
      const found = await translateTexts(target, batch);
      if (current.current === target) {
        batch.filter((text) => !found[text]).forEach((text) => failed.current.add(text));
        setWords((old) => {
          const next = { ...old, ...found };
          write(STORE + target, next);
          return next;
        });
        setStatus("idle");
      }
    } catch {
      pausedUntil.current = Date.now() + RETRY_MS;
      queue.current.clear();
      if (current.current === target) setStatus("failed");
    } finally {
      busy.current = false;
      if (queue.current.size) timer.current = setTimeout(flush, 60);
    }
  }, []);

  /** English in, chosen language out. Until a translation arrives, the English text is shown. */
  const tr = useCallback((text, values) => {
    let result = text;
    if (language !== "en" && text) {
      if (words[text]) result = words[text];
      else if (!failed.current.has(text) && text.length <= 900) {
        queue.current.add(text);
        clearTimeout(timer.current);
        timer.current = setTimeout(flush, 150);
      }
    }
    return values ? result.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match) : result;
  }, [language, words, flush]);

  const ui = useMemo(() => mapWords(UI.en, tr), [tr]);
  const value = useMemo(() => ({ language, setLanguage, tr, ui, status }), [language, setLanguage, tr, ui, status]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useLanguage = () => useContext(Context);
export const useTr = () => useContext(Context).tr;
export const savedValue = read;
export const saveValue = write;
