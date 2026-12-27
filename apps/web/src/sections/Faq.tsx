import { QuestionList } from "../components/QuestionList";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { useContent } from "../data/useContent";

export function Faq() {
  const { faq, ui } = useContent();
  return (
    <section id="faq" className="mx-auto max-w-4xl px-6 py-24">
      <SectionHeading title={ui.faq.title} description={ui.faq.description} />
      <Reveal>
        <QuestionList questions={faq} />
      </Reveal>
    </section>
  );
}
