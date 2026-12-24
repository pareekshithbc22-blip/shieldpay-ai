import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, CircleX, ShieldCheck, TriangleAlert } from "lucide-react";
import { useTr } from "../i18n.jsx";

const QUESTIONS = [
  { scam: true, from: "SMS", text: "Your electricity will be cut tonight at 9:30 pm because last month’s bill was not updated. Call our officer now on 98XXXXXX21.", why: "Power companies do not cut supply by text or give an officer’s mobile number. Check your bill in the official app." },
  { scam: false, from: "SMS", text: "Rs 899 spent on card XX2210 at an online store. Not you? Call the number printed on your card.", why: "It states a fact, has no link and sends you to the number on your own card." },
  { scam: true, from: "WhatsApp", text: "Hello, I am buying your sofa. I have sent a QR code. Scan it and enter your UPI PIN to receive ₹12,000.", why: "You never scan or enter a PIN to receive money. This would take ₹12,000 from you." },
  { scam: true, from: "Telegram", text: "Work from home. Rate hotels and earn ₹3,000 a day. You earned ₹150! Deposit ₹2,000 to unlock premium tasks.", why: "The small payout is bait. Each new ‘task’ needs a bigger deposit, and it never comes back." },
  { scam: false, from: "SMS", text: "Your OTP is XXXXXX for a payment of Rs 450. Do not share it with anyone, including bank staff.", why: "A normal OTP message. It is only dangerous if you read the code out to someone." },
  { scam: true, from: "Video call", text: "A man in uniform says your Aadhaar was used in a crime. He says you must stay on camera until a judge clears you.", why: "This is a ‘digital arrest’. The uniform and courtroom are props. Hang up." },
  { scam: false, from: "Bank app", text: "Your fixed deposit matures on 5 January. It will renew automatically. To change this, visit your branch or use this app.", why: "It appears inside the app you opened yourself, sets no trap and asks for nothing." },
  { scam: true, from: "Instagram", text: "Easy money for students! Let us use your bank account for company payments and keep 5% of each transfer.", why: "This makes you a money mule. The money is stolen, and the account holder can face police action." },
];
const CLUES = ["Is it trying to frighten, hurry or tempt me?", "Does it want money, a code or an app installed?", "Can I check this myself, without using their link or number?"];
const shuffled = () => QUESTIONS.map((q) => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(([, q]) => q);

export default function PracticePage() {
  const tr = useTr();
  const [round, setRound] = useState(shuffled);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const nextButton = useRef(null);
  const question = round[index];
  const answer = answers[index];
  const score = answers.filter(Boolean).length;

  useEffect(() => { if (answer !== undefined) nextButton.current?.focus({ preventScroll: true }); }, [answer]);

  if (!question) {
    const missedScams = round.filter((q, i) => q.scam && !answers[i]).length;
    return (
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-5xl leading-tight">{tr("{score} of {total} right", { score, total: round.length })}</h1>
        <p className="mx-auto mt-4 max-w-lg text-xl text-soft">
          {missedScams === 0 ? tr("You caught every scam. Share the habit: hold the payment, then check.") : tr("Scams that got past you: {n}. When a message brings fear, hurry or easy money, stop and check it.", { n: missedScams })}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => { setRound(shuffled()); setAnswers([]); setIndex(0); }} className="btn btn-main">{tr("Practise again")}</button>
          <a href="#library" className="btn btn-plain">{tr("See more examples")}</a>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col">
      <h1 className="text-3xl leading-tight sm:text-[2.3rem]">{tr("Scam or genuine?")}</h1>
      <div className="mt-5 flex gap-1.5" role="img" aria-label={`Question ${index + 1} of ${round.length}`}>
        {round.map((_, i) => <span key={i} className={`h-2 flex-1 rounded-full transition-colors ${answers[i] === true ? "bg-safe" : answers[i] === false ? "bg-danger" : i === index ? "bg-accent" : "bg-raised"}`} />)}
      </div>
      <AnimatePresence mode="wait">
        <motion.article key={index} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.22 }} className="mt-6 flex flex-1 flex-col">
          <div className="glass min-h-44 flex-1 rounded-3xl rounded-tl-md p-6 sm:p-8">
            <p className="font-medium text-soft">{tr(question.from)}</p>
            <p className="mt-2 text-2xl font-medium leading-snug">{tr(question.text)}</p>
          </div>
          {answer === undefined ? (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setAnswers([...answers, question.scam])} className="btn min-h-16 border-2 border-danger text-xl hover:bg-danger/12"><TriangleAlert size={23} aria-hidden /> {tr("Scam")}</button>
              <button type="button" onClick={() => setAnswers([...answers, !question.scam])} className="btn min-h-16 border-2 border-safe text-xl hover:bg-safe/12"><ShieldCheck size={23} aria-hidden /> {tr("Genuine")}</button>
            </div>
          ) : (
            <motion.div role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`mt-5 rounded-2xl border-2 p-5 ${answer ? "border-safe bg-safe/10" : "border-danger bg-danger/10"}`}>
              <h2 className="flex items-center gap-2.5 text-2xl font-bold leading-tight">{answer ? <CircleCheck size={26} className="text-safe" aria-hidden /> : <CircleX size={26} className="text-danger" aria-hidden />} {tr(answer ? "Right." : "Not quite.")} {tr(question.scam ? "This is a scam." : "This is genuine.")}</h2>
              <p className="mt-2 text-lg leading-snug">{tr(question.why)}</p>
              <button ref={nextButton} type="button" onClick={() => setIndex(index + 1)} className="btn btn-main mt-4">{tr(index + 1 < round.length ? "Next message" : "See my score")}</button>
            </motion.div>
          )}
        </motion.article>
      </AnimatePresence>
      </div>
      <aside className="grid gap-4 max-md:hidden sm:grid-cols-2 xl:grid-cols-1">
        <div className="rounded-2xl mesh p-5"><p className="font-semibold">{tr("Your score")}</p><p className="display text-6xl leading-none tabular-nums">{score}<span className="text-2xl">/{round.length}</span></p></div>
        <div className="rounded-2xl bg-lilac p-5"><h2 className="text-lg font-bold">{tr("Ask yourself three things")}</h2><ol className="mt-3 grid list-decimal gap-2.5 pl-5 leading-snug">{CLUES.map((clue) => <li key={clue}>{tr(clue)}</li>)}</ol></div>
      </aside>
    </div>
  );
}
