import { Languages } from "lucide-react";
import { LANGUAGES, useLanguage } from "../i18n.jsx";

export default function LanguageSelect({ className = "" }) {
  const { language, setLanguage, tr } = useLanguage();
  return (
    <label className={`relative block rounded-[0.625rem] border ${className}`}>
      <span className="sr-only">{tr("Language")}</span>
      <Languages size={19} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" aria-hidden />
      <select value={language} onChange={(event) => setLanguage(event.target.value)} className="min-h-11 w-full cursor-pointer rounded-[0.625rem] bg-transparent pl-10 pr-2 font-semibold">
        {LANGUAGES.map(({ id, label }) => <option key={id} value={id} lang={id}>{label}</option>)}
      </select>
    </label>
  );
}
