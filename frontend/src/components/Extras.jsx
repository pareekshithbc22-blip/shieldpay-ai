import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { useTr } from "../i18n.jsx";

export function CountUp({ value }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const still = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!seen || still) return undefined;
    const run = animate(0, value, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setShown(Math.round(v)) });
    return () => run.stop();
  }, [seen, still, value]);
  return <span ref={ref} className="tabular-nums"><span className="sr-only">{value.toLocaleString("en-IN")}</span><span aria-hidden>{(still ? value : shown).toLocaleString("en-IN")}</span></span>;
}

/** Side panel on the Check page: how to read the score, and what is worth pasting. */
export function ScoreGuide() {
  const tr = useTr();
  const bands = [
    ["0–29", "var(--safe)", "No scam signs found", "Still check the name in your UPI app."],
    ["30–69", "var(--warn)", "Suspicious", "Hold the payment and confirm it yourself."],
    ["70–100", "var(--danger)", "High risk", "Do not pay. Block the sender."],
  ];
  return (
    <aside className="grid gap-4 max-md:hidden sm:grid-cols-2 xl:grid-cols-1">
      <section className="glass rounded-2xl p-5">
        <h2 className="text-lg font-bold">{tr("How to read the score")}</h2>
        <ul className="mt-3 grid gap-3.5">
          {bands.map(([range, color, name, text]) => (
            <li key={range} className="flex gap-3">
              <span className="w-18 shrink-0 self-start rounded-md py-0.5 text-center font-bold tabular-nums text-page" style={{ background: color }}>{range}</span>
              <span className="leading-snug"><strong className="block">{tr(name)}</strong><span className="text-soft">{tr(text)}</span></span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl bg-mint p-5">
        <h2 className="text-lg font-bold">{tr("For a better answer")}</h2>
        <ul className="mt-2 grid list-disc gap-2 pl-5 leading-snug">
          <li>{tr("Paste the whole message, not only a part.")}</li>
          <li>{tr("Include the link, UPI ID or number they gave you.")}</li>
          <li>{tr("For a phone call, write what the caller said.")}</li>
        </ul>
      </section>
      <section className="rounded-2xl bg-rose p-5 sm:col-span-2 xl:col-span-1">
        <h2 className="text-lg font-bold">{tr("Already sent money?")}</h2>
        <p className="mt-1 leading-snug">{tr("Do not spend time here. Call 1930 first.")}</p>
        <a href="#rescue" className="btn mt-3 bg-sun text-on-sun">{tr("Open the rescue plan")}</a>
      </section>
    </aside>
  );
}
