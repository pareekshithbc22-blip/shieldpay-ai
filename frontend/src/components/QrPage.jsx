import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BanknoteArrowUp, Camera, CircleAlert, ImageUp, OctagonAlert, ShieldQuestion } from "lucide-react";
import { checkPayment } from "../api.js";
import { SignalList } from "./EvidenceSection.jsx";
import { openPicture, PICTURE_ACCEPT } from "../picture.js";
import { useTr } from "../i18n.jsx";

const LEVELS = {
  danger: { icon: OctagonAlert, color: "var(--danger)", title: "Do not pay this" },
  caution: { icon: CircleAlert, color: "var(--warn)", title: "Check before you pay" },
  unconfirmed: { icon: ShieldQuestion, color: "var(--accent)", title: "No warning signs, but not confirmed" },
};

const RULES = [
  ["Read the name", "Your UPI app shows who gets the money. If the name is not who you expect, stop.", "bg-sky"],
  ["Read the amount", "Some codes already contain an amount. Check it before you enter your PIN.", "bg-mint"],
  ["Look at the sticker", "In shops, scammers paste their code over the real one. Ask the shopkeeper to confirm the name.", "bg-peach"],
];

async function decode(image, width, height, thorough = false) {
  const { default: jsQR } = await import("jsqr");
  // Large photos are scaled down, and other sizes are tried because small codes need more detail.
  // For a chosen picture, the middle is also searched, where the code usually is.
  for (const part of thorough ? [1, 0.6] : [1]) {
    for (const limit of thorough ? [900, 1800, 450] : [900, 1800]) {
      const [w, h] = [width * part, height * part];
      const scale = Math.min(1, limit / Math.max(w, h));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(pixels.data, pixels.width, pixels.height);
      if (code?.data) return code.data;
      if (scale === 1 && !thorough) break;
    }
  }
  return null;
}

export default function QrPage({ onCheck }) {
  const tr = useTr();
  const [typed, setTyped] = useState("");
  const [scanning, setScanning] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const [error, setError] = useState("");
  const video = useRef(null);
  const file = useRef(null);

  const check = useCallback(async (payload) => {
    setError("");
    setOutcome(null);
    try {
      setOutcome({ payload, ...(await checkPayment(payload)) });
    } catch (problem) {
      setError(problem.message);
    }
  }, []);

  useEffect(() => {
    if (!scanning) return undefined;
    let stream;
    let timer;
    let stopped = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped) return stream.getTracks().forEach((track) => track.stop());
        video.current.srcObject = stream;
        await video.current.play();
        const look = async () => {
          if (stopped) return;
          const { videoWidth, videoHeight } = video.current;
          const data = videoWidth ? await decode(video.current, videoWidth, videoHeight) : null;
          if (stopped) return;
          if (data) {
            setScanning(false);
            check(data);
          } else timer = setTimeout(look, 250);
        };
        return look();
      } catch {
        if (!stopped) {
          setScanning(false);
          setError("The camera could not be opened. Allow camera access in your browser, or upload a photo of the code.");
        }
        return undefined;
      }
    })();
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [scanning, check]);

  async function readFile(chosen) {
    if (!chosen) return undefined;
    setError("");
    setOutcome(null);
    let picture;
    try {
      picture = await openPicture(chosen);
    } catch (problem) {
      return setError(problem.message);
    }
    try {
      const data = await decode(picture.image, picture.width, picture.height, true);
      if (data) check(data);
      else setError("No QR code was found in this picture. Crop it close to the code and try again.");
    } catch {
      setError("The QR reader did not load. Refresh the page and try again.");
    } finally {
      picture.close();
    }
    return undefined;
  }

  const level = outcome && LEVELS[outcome.level];
  return (
    <div>
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("See who gets the money")}</h1>
      <p className="mt-2 max-w-xl text-lg text-soft">{tr("Check a QR code, UPI ID or payment link before you open your UPI app. The picture is never saved or sent to AI.")}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div className="glass rounded-2xl p-5">
          <div onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); readFile(event.dataTransfer.files[0]); }}
            className="relative grid aspect-square place-items-center overflow-hidden rounded-xl border border-line bg-raised">
            {scanning ? <video ref={video} muted playsInline className="size-full object-cover" /> : (
              <svg viewBox="0 0 21 21" className="w-1/2 text-accent opacity-45" fill="currentColor" aria-hidden>
                <path d="M0 0h7v7H0zM1 1v5h5V1zM2 2h3v3H2zM14 0h7v7h-7zM15 1v5h5V1zM16 2h3v3h-3zM0 14h7v7H0zM1 15v5h5v-5zM2 16h3v3H2zM9 0h1v2H9zM11 1h2v1h-2zM9 4h2v1H9zM12 5h1v2h-1zM9 8h3v1H9zM0 9h2v1H0zM4 9h3v2H4zM14 9h2v1h-2zM18 8h3v2h-3zM8 11h2v2H8zM12 11h4v1h-4zM17 12h2v2h-2zM10 14h2v2h-2zM14 15h3v1h-3zM19 16h2v3h-2zM9 18h3v1H9zM14 18h2v3h-2zM11 20h2v1h-2z" fillRule="evenodd" />
              </svg>
            )}
            <span aria-hidden className="scanline absolute inset-x-6 h-1 rounded-full bg-accent shadow-[0_0_18px_4px_var(--glow-a)]" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => { setOutcome(null); setError(""); setScanning(!scanning); }} className="btn btn-main"><Camera size={19} aria-hidden /> {tr(scanning ? "Stop" : "Camera")}</button>
            <button type="button" onClick={() => file.current.click()} className="btn btn-plain"><ImageUp size={19} aria-hidden /> {tr("Upload")}</button>
            <input ref={file} type="file" accept={PICTURE_ACCEPT} className="hidden" onChange={(event) => { readFile(event.target.files[0]); event.target.value = ""; }} />
          </div>
          <form onSubmit={(event) => { event.preventDefault(); if (typed.trim().length >= 3) check(typed.trim()); }} className="mt-5">
            <label htmlFor="payid" className="mb-1.5 block font-semibold">{tr("Or type a UPI ID or link")}</label>
            <div className="flex gap-2">
              <input id="payid" value={typed} maxLength={2000} autoComplete="off" autoCapitalize="none" placeholder="name@bank" onChange={(event) => setTyped(event.target.value)} className="field min-h-11 min-w-0" />
              <button type="submit" disabled={typed.trim().length < 3} className="btn btn-plain shrink-0">{tr("Check")}</button>
            </div>
          </form>
        </div>

        <div aria-live="polite">
          {error && <p role="alert" className="rounded-xl border border-danger/50 bg-danger/10 px-4 py-3">{tr(error)}</p>}
          {!outcome && !error && (
            <div className="flex h-full flex-col gap-4 text-lg leading-snug">
              <div className="flex-1 content-center rounded-3xl mesh p-6 sm:p-8">
              <p className="display text-2xl leading-tight">{tr("Scanning a QR code always sends money. It never brings money in.")}</p>
              <p className="mt-3">{tr("If a buyer, a refund agent or a “bank officer” tells you to scan or enter a PIN to receive money, it is a scam.")}</p>
              </div>
              <ul className="grid gap-4 max-md:hidden lg:grid-cols-3">
                {RULES.map(([title, text, tint]) => <li key={title} className={`rounded-2xl p-5 ${tint}`}><strong className="block text-xl leading-tight">{tr(title)}</strong><span className="mt-2 block text-base leading-snug">{tr(text)}</span></li>)}
              </ul>
            </div>
          )}
          {outcome && (
            <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex h-full flex-col rounded-2xl border-2 p-5 sm:p-6" style={{ borderColor: level.color, background: `color-mix(in srgb, ${level.color} 10%, var(--panel))` }}>
              <h2 className="flex items-start gap-3 text-2xl font-bold leading-tight" style={{ color: level.color }}><level.icon size={28} className="shrink-0" aria-hidden /> {tr(level.title)}</h2>
              {outcome.kind === "upi" && (
                <p className="mt-4 flex items-start gap-3 rounded-xl bg-ink px-4 py-3 text-lg font-bold leading-snug text-page"><BanknoteArrowUp size={24} className="shrink-0" aria-hidden /> {outcome.amount ? tr("If you pay, ₹{amount} will leave your account.", { amount: outcome.amount }) : tr("If you pay, money will leave your account.")}</p>
              )}
              <dl className="mt-3 divide-y divide-line text-lg wrap-anywhere">
                {[["Payee name", outcome.payee_name], ["UPI ID", outcome.upi_id], ["Amount", outcome.amount && `₹${outcome.amount}`], ["Note", outcome.note], ["Contents", outcome.kind !== "upi" && outcome.payload]].filter(([, value]) => value)
                  .map(([name, value]) => <div key={name} className="grid grid-cols-[8rem_1fr] gap-4 py-3"><dt className="text-soft">{tr(name)}</dt><dd className="font-semibold">{value}</dd></div>)}
              </dl>
              <p className="mt-auto border-t border-line pt-4 leading-snug">{tr("The payee name inside a QR code can be faked. Trust the name your UPI app shows on the payment screen.")}</p>
              <button type="button" onClick={() => onCheck(outcome.payload)} className="btn btn-plain mt-4 w-full">{tr("Run a full check with all agents")}</button>
            </motion.section>
          )}
        </div>
      </div>
      {outcome && (
        <section aria-labelledby="qr-why" className="glass mt-5 rounded-2xl px-5 pb-2 pt-5 sm:px-6">
          <h2 id="qr-why" className="mb-3 text-2xl font-semibold">{tr("What we found")}</h2>
          <SignalList cards={outcome.cards} />
        </section>
      )}
    </div>
  );
}
