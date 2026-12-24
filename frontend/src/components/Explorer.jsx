import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Flag, Search } from "lucide-react";
import { getScams, getStats, ONLINE } from "../api.js";
import { CATEGORIES, VERDICTS } from "../content.js";
import ReportModal from "./ReportModal.jsx";
import { useTr } from "../i18n.jsx";

const SOURCES = { seed: "Curated example", scan: "Past check", community: "User report, unverified" };
const LABELS = { SAFE: "Safe", SUSPICIOUS: "Suspicious", HIGH_RISK_SCAM: "High risk" };
const NO_FILTERS = { q: "", category: "", verdict: "", source: "", page: 1 };

export function StatsBar({ stats }) {
  const tr = useTr();
  const items = [
    ["Total scans", stats?.total_scans, ONLINE ? "checks made in this browser" : "checks run on this computer"],
    ["Scams blocked", stats?.scams_blocked, "checks rated high risk"],
    ["Top threat category", stats?.top_threat, "across all stored records"],
  ];
  return (
    <dl className="glass grid divide-y divide-line rounded-2xl sm:grid-cols-[1fr_1fr_2fr] sm:divide-x sm:divide-y-0">
      {items.map(([label, value, hint]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 px-5 py-4 sm:block">
          <dt className="font-medium">{tr(label)}<span className="block text-sm font-normal text-soft">{tr(hint)}</span></dt>
          <dd className="text-right text-3xl font-bold leading-tight tabular-nums sm:mt-2 sm:text-left">{stats ? (typeof value === "string" ? tr(value) : value ?? tr("None yet")) : "…"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ThreatBars({ stats, onPick, active }) {
  const tr = useTr();
  const rows = stats?.by_category.slice(0, 6) ?? [];
  if (!rows.length) return null;
  const largest = rows[0].count;
  return (
    <section aria-labelledby="threats" className="glass mt-4 rounded-2xl p-5">
      <h2 id="threats" className="text-lg font-semibold">{tr("Records by scam type")}</h2>
      <ul className="mt-3 grid gap-x-8 gap-y-1 md:grid-cols-2">
        {rows.map(({ category, count }) => (
          <li key={category}>
            <button type="button" aria-pressed={active === category} onClick={() => onPick(active === category ? "" : category)}
              className="grid min-h-11 w-full grid-cols-[minmax(0,9.5rem)_1fr_2rem] items-center gap-3 rounded-lg text-left aria-pressed:text-accent">
              <span className="truncate">{tr(category)}</span>
              <span className="h-2.5 rounded-full bg-raised"><motion.span className="block h-full rounded-full bg-action" initial={{ width: 0 }} animate={{ width: `${(count / largest) * 100}%` }} transition={{ duration: 0.7, ease: "easeOut" }} /></span>
              <span className="text-right tabular-nums">{count}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Record({ record }) {
  const tr = useTr();
  const { color, text } = VERDICTS[record.verdict];
  return (
    <li className="glass flex flex-col rounded-xl border-t-4 p-4" style={{ borderTopColor: color }}>
      <div className="flex items-baseline justify-between gap-3">
        <span className={`font-semibold ${text}`}>{tr(LABELS[record.verdict])}</span>
        <span className="text-sm tabular-nums text-soft">{tr("Risk")} {record.risk_score}</span>
      </div>
      <h3 className="mt-1 text-lg font-semibold leading-snug wrap-anywhere">{record.title}</h3>
      <p className="text-sm text-soft">{tr(record.category)}</p>
      <details className="group mt-2">
        <summary className="list-none leading-snug text-soft [&::-webkit-details-marker]:hidden">
          <span className="line-clamp-3 group-open:line-clamp-none wrap-anywhere">{record.message}</span>
          <span className="mt-1 inline-block py-1 font-medium text-accent underline underline-offset-4 group-open:hidden">{tr("Show details")}</span>
        </summary>
        <p className="mt-2 leading-snug">{record.summary}</p>
        {record.indicators.length > 0 && <p className="mt-2 text-sm leading-snug text-soft">{tr("Signs")}: {record.indicators.join(", ")}</p>}
      </details>
      <p className="mt-auto pt-3 text-sm text-soft">
        {tr(SOURCES[record.source])}{record.times_seen > 1 && ` (${record.times_seen}×)`}
      </p>
    </li>
  );
}

function Filter({ label, value, onChange, options, all }) {
  const tr = useTr();
  return (
    <label className="block min-w-0"><span className="sr-only">{label}</span>
      <select value={value} onChange={onChange} className="field min-h-11">
        <option value="">{all}</option>
        {options.map(([id, name]) => <option key={id} value={id}>{tr(name)}</option>)}
      </select>
    </label>
  );
}

export default function Explorer() {
  const tr = useTr();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [reporting, setReporting] = useState(false);
  const [saved, setSaved] = useState("");
  const [version, setVersion] = useState(0);
  const set = (name) => (event) => setFilters({ ...filters, [name]: event.target.value, page: 1 });
  const refresh = useCallback(() => setVersion((n) => n + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      getScams(filters, controller.signal)
        .then((page) => { setData(page); setError(""); })
        .catch((problem) => problem.name !== "AbortError" && setError(problem.message));
    }, filters.q ? 250 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [filters, version]);

  useEffect(() => {
    const load = () => getStats().then(setStats).catch(() => undefined);
    load();
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, [version]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("Scam library")}</h1>
          <p className="mt-1 max-w-xl text-soft">{tr("Known tricks, past checks and user reports. Search it for the words in your message.")}</p>
        </div>
        <button type="button" onClick={() => { setSaved(""); setReporting(true); }} className="btn shrink-0 btn-main"><Flag size={18} aria-hidden /> {tr("Report a scam")}</button>
      </div>
      <div className="max-md:hidden">
      <StatsBar stats={stats} />
      <ThreatBars stats={stats} active={filters.category} onPick={(category) => setFilters({ ...filters, category, page: 1 })} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="relative block"><span className="sr-only">{tr("Search scams")}</span>
          <Search size={19} className="pointer-events-none absolute left-3.5 top-3 text-soft" aria-hidden />
          <input type="search" maxLength={100} value={filters.q} onChange={set("q")} placeholder={tr("Search parcel, OTP, Telegram")} className="field min-h-11 pl-10.5" />
        </label>
        <Filter label={tr("Category")} all={tr("All categories")} value={filters.category} onChange={set("category")} options={[...CATEGORIES, "Legitimate"].map((name) => [name, name])} />
        <Filter label={tr("Risk")} all={tr("All risk levels")} value={filters.verdict} onChange={set("verdict")} options={Object.entries(LABELS)} />
        <Filter label={tr("Source")} all={tr("All sources")} value={filters.source} onChange={set("source")} options={Object.entries(SOURCES)} />
      </div>

      <p role="status" className="mt-4 min-h-6 text-soft">{(saved && tr(saved)) || (data && !error ? tr("Records: {n}", { n: data.total }) : "")}</p>
      {error && <p role="alert" className="mt-2 rounded-xl border border-danger/50 bg-danger/10 px-4 py-3">{error} <button type="button" onClick={refresh} className="font-semibold underline underline-offset-4">{tr("Try again")}</button></p>}
      {data && !error && data.total === 0 && (
        <div className="py-14 text-center">
          <p className="text-xl font-semibold">{tr("Nothing matches these filters")}</p>
          <p className="mt-1 text-soft">{tr("Try fewer words. A missing record does not mean a message is safe.")}</p>
          <button type="button" onClick={() => setFilters(NO_FILTERS)} className="btn btn-plain mt-4">{tr("Clear filters")}</button>
        </div>
      )}
      {data && !error && <ul className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((record) => <Record key={record.id} record={record} />)}</ul>}
      {data && !error && data.pages > 1 && (
        <nav aria-label={tr("Pages")} className="mt-6 flex items-center justify-center gap-4">
          <button type="button" aria-label={tr("Previous page")} disabled={data.page <= 1} onClick={() => setFilters({ ...filters, page: data.page - 1 })} className="btn border border-line px-3"><ChevronLeft size={20} /></button>
          <span className="tabular-nums">{tr("Page {page} of {pages}", { page: data.page, pages: data.pages })}</span>
          <button type="button" aria-label={tr("Next page")} disabled={data.page >= data.pages} onClick={() => setFilters({ ...filters, page: data.page + 1 })} className="btn border border-line px-3"><ChevronRight size={20} /></button>
        </nav>
      )}
      {reporting && <ReportModal onClose={() => setReporting(false)} onSaved={() => { setReporting(false); setSaved("Report saved. Thank you."); setFilters(NO_FILTERS); refresh(); }} />}
    </div>
  );
}
