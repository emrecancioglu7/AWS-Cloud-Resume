import { ChevronDown } from "lucide-react";
import { focusRingInset } from "../styles/focusRing";

/** Questions that open on a click. Native <details>, so every answer is in the page whether it is open or not. */
export function QuestionList({ questions }: { questions: readonly { question: string; answer: string }[] }) {
  return (
    <div className="space-y-3">
      {questions.map(({ question, answer }, i) => (
        <details key={question} open={i === 0} className="group rounded-2xl border border-(--color-border) bg-(--color-surface)/80 open:border-(--color-accent)/50">
          <summary className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-3 hover:text-(--color-accent) [&::-webkit-details-marker]:hidden ${focusRingInset}`}>
            <h3 className="font-heading font-semibold">{question}</h3>
            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-(--color-accent) transition-transform group-open:rotate-180" />
          </summary>
          <p className="px-5 pb-5 leading-relaxed text-(--color-text-muted)">{answer}</p>
        </details>
      ))}
    </div>
  );
}
