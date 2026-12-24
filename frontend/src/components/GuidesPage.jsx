import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, ShieldCheck } from "lucide-react";
import GuideIcon from "./GuideIcon.jsx";
import { GUIDES } from "../guides.js";
import { useTr } from "../i18n.jsx";

export default function GuidesPage({ selected }) {
  const tr = useTr();
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const list = GUIDES.filter((guide) => {
    const text = [guide.name, guide.hook, ...guide.how, ...guide.signs].flatMap((item) => [item, tr(item)]).join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const guide = GUIDES.find(({ id }) => id === selected) ?? list[0] ?? GUIDES[0];
  return (
    <div>
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("Scam guides")}</h1>
      <p className="mt-2 max-w-2xl text-lg text-soft">{tr("Ten common tricks: how each one works, what gives it away and what to do.")}</p>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div>
          <label className="relative block"><span className="sr-only">{tr("Search guides")}</span>
            <Search size={19} className="pointer-events-none absolute left-3.5 top-3 text-soft" aria-hidden />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("Search guides")} className="field min-h-11 pl-10.5" />
          </label>
          <ul className="mt-3 flex gap-2 overflow-x-auto pb-2 lg:grid lg:overflow-visible">
            {list.map((item) => (
              <li key={item.id} className="shrink-0"><a href={`#guides/${item.id}`} aria-current={item === guide ? "true" : undefined} className="flex min-h-11 items-center gap-3 whitespace-nowrap rounded-xl px-3 font-semibold hover:bg-panel aria-[current=true]:bg-brand aria-[current=true]:text-on-brand lg:whitespace-normal"><GuideIcon id={item.id} size={19} className="shrink-0" /> {tr(item.name)}</a></li>
            ))}
          </ul>
          {list.length === 0 && <p className="mt-3 text-soft">{tr("No guide matches. Try one word, such as job or QR.")}</p>}
        </div>
        <AnimatePresence mode="wait">
          <motion.article key={guide.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <header className="mesh rounded-3xl p-6 sm:p-9">
              <GuideIcon id={guide.id} size={34} className="mb-4" />
              <h2 className="display text-3xl leading-tight sm:text-[2.3rem]">{tr(guide.name)}</h2>
              <p className="mt-2 text-xl leading-snug">{tr(guide.hook)}</p>
            </header>
            <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <section className="glass rounded-2xl p-6">
                <h3 className="text-xl font-bold">{tr("How it works")}</h3>
                <ol className="mt-4 grid gap-5">{guide.how.map((step, index) => <li key={step} className="flex gap-4 text-lg leading-snug"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-bold text-on-brand">{index + 1}</span> {tr(step)}</li>)}</ol>
              </section>
              <section className="rounded-2xl bg-rose p-6">
                <h3 className="text-xl font-bold">{tr("What gives it away")}</h3>
                <ul className="mt-4 grid list-disc gap-3 pl-5 text-lg leading-snug">{guide.signs.map((sign) => <li key={sign}>{tr(sign)}</li>)}</ul>
              </section>
              <section className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl bg-mint p-6 md:col-span-2">
                <ShieldCheck size={36} aria-hidden />
                <div className="min-w-60 flex-1"><h3 className="text-xl font-bold">{tr("What to do")}</h3><p className="mt-1 text-lg leading-snug">{tr(guide.act)}</p></div>
                <a href="#check" className="btn bg-sun text-on-sun">{tr("Check a message")}</a>
              </section>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}
