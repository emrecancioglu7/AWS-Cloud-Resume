import { useEffect, useRef, useState } from "react";
import { animate, useMotionValue, useReducedMotion } from "framer-motion";
import type { Lang } from "../text";
import UnsScene from "../UnsScene";
import { articleSceneText } from "./text";
import { ACCENT, DANGER, Picture } from "./parts";

// The scenes of the article about the Unified Namespace

const STORY_SECONDS = 20;

/** The story of the home page's Approach section, played by the clock instead of the scrollbar */
export function TemperatureStory({ lang, playing }: { lang: Lang; playing: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const progress = useMotionValue(prefersReducedMotion ? 1 : 0);
  // The visitor picked a step: it stays, unless it is the first one, which plays the story again
  const [isPicked, setIsPicked] = useState(false);
  const jumping = useRef<ReturnType<typeof animate>>(undefined);

  useEffect(() => {
    if (!playing || isPicked || prefersReducedMotion) return;
    const story = animate(progress, 1, { duration: STORY_SECONDS * (1 - progress.get()), ease: "linear" });
    return () => story.stop();
  }, [playing, isPicked, prefersReducedMotion, progress]);

  function jump(target: number) {
    jumping.current?.stop();
    if (prefersReducedMotion) return progress.set(target);
    setIsPicked(true);
    jumping.current = animate(progress, target, { duration: 0.8, onComplete: () => setIsPicked(target !== 0) });
  }

  return <UnsScene lang={lang} playing={playing} progress={progress} onJump={jump} />;
}

const MAX = 12;
const TEXT_COUNT = 10; // the number of systems in the text beside it
const SIZE = 200;

/** Every system connected with every other one, next to every system connected with a centre */
export function ConnectionCount({ lang, playing }: { lang: Lang; playing: boolean }) {
  const t = articleSceneText[lang].connections;
  const prefersReducedMotion = useReducedMotion();
  const [picked, setPicked] = useState<number | null>(null);
  const [grown, setGrown] = useState(2);
  const count = picked ?? (prefersReducedMotion ? TEXT_COUNT : grown);

  useEffect(() => {
    if (!playing || prefersReducedMotion || picked !== null || grown >= TEXT_COUNT) return;
    const id = setTimeout(() => setGrown(grown + 1), 650);
    return () => clearTimeout(id);
  }, [playing, prefersReducedMotion, picked, grown]);

  const spots = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    return [SIZE / 2 + Math.cos(angle) * 78, SIZE / 2 + Math.sin(angle) * 78] as const;
  });
  const pairs = spots.flatMap((a, i) => spots.slice(i + 1).map((b) => [a, b] as const));
  const sides = [
    { title: t.sides[0], color: DANGER, links: pairs, isHub: false },
    { title: t.sides[1], color: ACCENT, links: spots.map((a) => [a, [SIZE / 2, SIZE / 2]] as const), isHub: true },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {sides.map(({ title, color, links, isHub }) => (
          <div key={title} className="text-center">
            <p className="text-sm font-semibold text-(--color-text)">{title}</p>
            <Picture view={[SIZE, SIZE]} label={t.describe(title, count, links.length)} className="mx-auto max-w-64">
              {links.map(([[ax, ay], [bx, by]], i) => (
                <path key={`${count}-${i}`} d={`M${ax} ${ay}L${bx} ${by}`} pathLength="1" strokeDasharray="1" className="scene-draw" style={{ animationDuration: "0.5s" }} stroke={color} strokeWidth="1.5" opacity="0.6" />
              ))}
              {isHub &&
                spots.map(([x, y], i) => (
                  <circle key={`${count}-${i}`} r="3.5" fill={ACCENT} className="scene-packet" style={{ offsetPath: `path("M${x} ${y}L100 100")`, animationDuration: "1.8s", animationDelay: `${0.5 + i * 0.12}s` }} />
                ))}
              {spots.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="9" fill="var(--color-surface)" stroke={color} strokeWidth="2.5" />
              ))}
              {isHub && (
                <>
                  <circle cx="100" cy="100" r="24" fill="var(--color-surface)" stroke={ACCENT} strokeWidth="2.5" />
                  <text x="100" y="105.500" textAnchor="middle" fontSize="15" fontWeight="700" fill={ACCENT}>UNS</text>
                </>
              )}
            </Picture>
            <p className="font-heading text-3xl font-bold tabular-nums" style={{ color }}>{links.length}</p>
            <p className="text-sm">{t.unit}</p>
          </div>
        ))}
      </div>
      <label className="mx-auto flex max-w-md items-center gap-4 text-sm font-medium text-(--color-text)">
        {t.systems}
        <input type="range" min={2} max={MAX} value={count} onChange={(e) => setPicked(Number(e.target.value))} className="h-11 min-w-0 flex-1 cursor-pointer" style={{ accentColor: ACCENT }} />
        <span className="w-6 text-right font-heading text-lg tabular-nums">{count}</span>
      </label>
    </div>
  );
}
