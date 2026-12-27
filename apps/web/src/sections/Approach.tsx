import { useRef } from "react";
import { useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { CountUpMetric } from "../components/AnimatedMetrics";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { focusRing } from "../styles/focusRing";
import { useContent } from "../data/useContent";
import { Stage } from "../scenes/Stage";
import { lazyScene } from "../scenes/lazyScene";
import { sceneText } from "../scenes/text";
import { STEPS } from "../scenes/unsGeometry";

const UnsScene = lazyScene(() => import("../scenes/UnsScene"));

// The story ends here on the scroll way (of 275vh - 100vh). The finished picture then stays for a while, because
// the spring lags behind the scrollbar and the last step would otherwise still be running when the card lets go.
const STORY_END = 0.76;

// The card stays pinned while scrolling untangles the systems. With reduced motion nothing is pinned:
// the finished picture shows, and the steps above it switch it.
export function Approach() {
  const { ui, lang } = useContent();
  const text = ui.approach;
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const story = useTransform(scrollYProgress, [0, STORY_END, 1], [0, 1, 1]);
  const smooth = useSpring(story, { stiffness: 400, damping: 40, restDelta: 0.0005 });
  const still = useMotionValue(1);

  function jump(progress: number) {
    const track = trackRef.current;
    if (prefersReducedMotion || !track) return still.set(progress);
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + progress * STORY_END * (track.offsetHeight - window.innerHeight), behavior: "smooth" });
  }

  return (
    <section id="approach" className="pt-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading title={text.title} description={text.description} />
      </div>
      {/* The negative margins take back most of the empty space around the centered card in tall windows */}
      <div ref={trackRef} className="relative -my-[max(0px,calc((100vh-40rem)/2))] h-[275vh] motion-reduce:my-0 motion-reduce:h-auto">
        <div className="sticky top-0 mx-auto flex h-screen max-w-6xl flex-col justify-center px-6 max-sm:pt-6 motion-reduce:static motion-reduce:h-auto">
          {/* On phones the pause button goes left: the back-to-top button would cover it */}
          <Stage isPausable className="min-h-[30rem] rounded-xl border border-(--color-border) bg-(--color-surface) p-4 pb-13 max-sm:[&>button]:right-auto max-sm:[&>button]:left-3 sm:p-6 sm:pb-14 lg:pb-6">
            {(playing) => <UnsScene lang={lang} playing={playing} progress={prefersReducedMotion ? still : smooth} onJump={jump} />}
          </Stage>
        </div>
      </div>
      <Reveal className="mx-auto max-w-6xl px-6 pt-8 pb-24">
        <h3 className="mb-5 text-center font-heading text-xl font-semibold">{text.resultsTitle}</h3>
        <ul className="grid gap-4 sm:grid-cols-3">
          {text.results.map(({ metric, label }, i) => (
            <li key={label} className="rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-5 text-center">
              <span className="block font-heading text-3xl">
                <CountUpMetric value={metric} />
              </span>
              <span className="mt-1 block text-sm text-(--color-text-muted)">{label}</span>
              <button
                type="button"
                onClick={() => {
                  jump(STEPS[i + 1].target);
                  if (prefersReducedMotion) trackRef.current?.scrollIntoView({ block: "center" });
                }}
                className={`mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-(--color-border) px-3 py-1 text-xs font-medium text-(--color-accent) max-md:min-h-11 hover:border-(--color-accent) ${focusRing}`}
              >
                {text.resultStep.replace("{number}", String(i + 2)).replace("{name}", sceneText[lang].uns.steps[i + 1])}
                <ArrowUp size={13} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
