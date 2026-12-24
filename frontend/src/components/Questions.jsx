import { ChevronDown } from "lucide-react";
import { useTr } from "../i18n.jsx";

const QUESTIONS = [
  ["Is it free?", "Yes. There is no sign-up and no payment. The AI uses Google Gemini’s free tier, which has a daily limit. When the limit is reached, the built-in checks still work."],
  ["Can it get my money back?", "No. Only your bank and the police can try to stop or return money. The rescue plan shows you whom to contact and in which order."],
  ["Can it be wrong?", "Yes. New tricks can slip through, and a genuine message can look suspicious. Use the answer as a second opinion and confirm through an official number."],
  ["What happens to my message?", "It is checked on the computer running ShieldPay AI, and by Google Gemini when AI is on. Saved checks have phone numbers, IDs and names removed. Screenshots are not saved."],
  ["Does it work on a phone?", "Yes. The pages fit a phone screen, and the app can be added to the home screen."],
];

export default function Questions() {
  const tr = useTr();
  return (
    <section aria-labelledby="questions" className="glass rounded-2xl p-6">
      <h2 id="questions" className="text-xl font-bold">{tr("Questions people ask")}</h2>
      <div className="mt-2 divide-y divide-line">
        {QUESTIONS.map(([question, reply]) => (
          <details key={question} className="group">
            <summary className="flex min-h-13 list-none items-center justify-between gap-4 py-2 font-semibold leading-snug [&::-webkit-details-marker]:hidden">{tr(question)} <ChevronDown size={19} className="shrink-0 text-soft transition-transform group-open:rotate-180" aria-hidden /></summary>
            <p className="max-w-2xl pb-4 leading-normal text-soft">{tr(reply)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
