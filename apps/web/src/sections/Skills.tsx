import { useRef, useState } from "react";
import { useMotionValue } from "framer-motion";
import { useContent } from "../data/useContent";
import { isUsed, skillUses } from "../data/skillUses";
import { SkillArea, type Area } from "../components/SkillArea";
import { RevealGroup, RevealItem } from "../components/RevealGroup";
import { SectionHeading } from "../components/SectionHeading";
import { Reveal } from "../components/Reveal";
import { SkipSection } from "../components/SkipSection";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePinnedScroll } from "../hooks/usePinnedScroll";
import { Stage } from "../scenes/Stage";
import { lazyScene } from "../scenes/lazyScene";

const GraphScene = lazyScene(() => import("../scenes/GraphScene"));
const GraphList = lazyScene(() => import("../scenes/GraphList"));

export function Skills() {
  const { skillCategories, ui, lang } = useContent();
  const isWide = useMediaQuery("(min-width: 768px)");
  const mapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ area: number; skill: number } | null>(null);
  // The point chosen on the map: by the visitor there, or by opening a skill up here
  const [picked, setPicked] = useState<string | null>(null);

  const growth = useMotionValue(0);
  const { trackRef, cardRef, isPinned, goTo, trackStyle, frameStyle } = usePinnedScroll({
    screens: 3, // seven years and the whole picture
    isAllowed: isWide,
    onScroll: (progress, isJump) => !isJump && growth.set(progress),
  });

  const areas = skillCategories.flatMap((category, index) => ("featured" in category ? [{ index, category: category as Area }] : []));
  const rest = skillCategories.filter((category) => !("featured" in category));

  function handleOpen(area: number, skill: number) {
    const isClosing = open?.area === area && open.skill === skill;
    setOpen(isClosing ? null : { area, skill });
    setPicked(isClosing ? null : (skillUses[area][skill].topic ?? null));
  }

  return (
    <section id="skills" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading title={ui.skills.title} description={ui.skills.description} />
      <p className="-mt-4 mb-8 text-center text-sm text-(--color-text-muted)">{ui.skills.hint}</p>

      <div data-spot>
        <RevealGroup className="grid gap-5 lg:grid-cols-2">
          {areas.map(({ index, category }) => (
            <RevealItem key={category.name}>
              <SkillArea
                index={index}
                area={category}
                uses={skillUses[index]}
                open={open?.area === index && isUsed(skillUses[index][open.skill]) ? open.skill : null}
                onOpen={(skill) => handleOpen(index, skill)}
                onShowOnMap={() => {
                  setPicked(open ? (skillUses[open.area][open.skill].topic ?? null) : null);
                  mapRef.current?.scrollIntoView();
                }}
              />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      <Reveal>
        <dl className="mt-5 grid gap-x-10 gap-y-4 rounded-2xl border border-(--color-border) px-5 py-4 md:grid-cols-[1fr_auto] md:px-6">
          {rest.map(({ name, skills }) => (
            <div key={name}>
              <dt className="font-heading font-semibold">{name}</dt>
              <dd className="text-sm text-(--color-text-muted)">{skills.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <div ref={mapRef} className="mt-14 scroll-mt-16 md:scroll-mt-8">
        <Reveal>
          <h3 className="mb-1 font-heading text-xl font-semibold">{ui.graph.title}</h3>
          <p className="mb-5 text-(--color-text-muted)">{ui.graph.description}</p>
        </Reveal>
        <div ref={trackRef} className="relative" style={trackStyle}>
          <div style={frameStyle}>
            <div ref={cardRef}>
              {isWide ? (
                <Stage isPausable={!isPinned} className="min-h-[min(41rem,calc(100svh-4rem))] rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-5">
                  {(playing) => <GraphScene lang={lang} playing={playing} picked={picked} onPick={setPicked} isPinned={isPinned} growth={growth} onJump={goTo} />}
                </Stage>
              ) : (
                <Stage className="min-h-[100rem] rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-4">{() => <GraphList lang={lang} picked={picked} onPick={setPicked} />}</Stage>
              )}
            </div>
            {isPinned && <SkipSection to="resume" />}
          </div>
        </div>
      </div>
    </section>
  );
}
