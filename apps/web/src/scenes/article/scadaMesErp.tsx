import { useState } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { floorAt, IsoBox, Tiles } from "../iso";
import { Sprite, WallScreen, type SpriteName } from "../Sprite";
import type { Lang } from "../text";
import { usePhase } from "../usePhase";
import { ACCENT, Choices, DANGER, Machine, Packets, Picture, Tag, Way, WARNING, type Spot } from "./parts";
import { articleSceneText } from "./text";

// The scenes of the article about SCADA, MES and ERP

const INFO = "var(--color-info)";
const NAMES = ["ERP", "MES", "SCADA"];

/* Cover: three floors like stairs; the work order goes down and the result comes back up */
type Layout = { view: Spot; /** The middle of each floor's top */ floors: [Spot, Spot, Spot]; heights: number[]; half: number; unit: number };
const WIDE: Layout = { view: [720, 330], floors: [[130, 112], [360, 168], [590, 232]], heights: [96, 58, 18], half: 62, unit: 12 };
const TALL: Layout = { view: [360, 300], floors: [[68, 92], [180, 148], [292, 206]], heights: [78, 46, 14], half: 34, unit: 7 };
const BARS = [22, 34, 28, 41, 36, 46];

export function FloorsCover({ isSmall = false }: { isSmall?: boolean }) {
  const isWide = useMediaQuery("(min-width: 640px)") && !isSmall;
  const { view, floors, heights, half, unit } = isWide ? WIDE : TALL;
  const steps = [0, 1].map((i) => {
    const [[ax, ay], [bx, by]] = [floors[i], floors[i + 1]];
    const middle = (ax + bx) / 2;
    return {
      down: `M${ax + unit * 3} ${ay - unit * 2}Q${middle + unit} ${ay - unit * 5} ${bx - unit * 3} ${by - unit * 2}`,
      up: `M${bx - unit * 4} ${by + unit * 2}Q${middle - unit} ${by + unit * 2.6} ${ax + unit * 4} ${ay + unit * 1.6}`,
    };
  });
  const [erp, mes, scada] = floors.map(([x, y]) => floorAt(x, y));
  return (
    <Picture view={view} className="h-full">
      <Tiles />
      {floors.map(([x, y], i) => {
        const base = floorAt(x, y + heights[i]);
        return <IsoBox key={i} x={base.x - half} y={base.y - half} w={half * 2} d={half * 2} h={heights[i]} color={i === 1 ? ACCENT : undefined} strength={0.8} />;
      })}
      <Sprite name="workstation" {...erp} unit={unit * 1.35} />
      <WallScreen {...mes} unit={unit * 1.3}>
        {BARS.map((height, i) => (
          <rect key={i} x={12 + i * 13} y={54 - height} width="8" height={height} rx="1.5" fill={ACCENT} opacity={0.45 + i * 0.1} className="article-bar" style={{ animationDelay: `${i * 0.25}s` }} />
        ))}
      </WallScreen>
      <Sprite name="cnc" {...scada} unit={unit * 1.05} />
      {steps.map(({ down, up }, i) => (
        <g key={down}>
          <Way d={down} />
          <Packets d={down} seconds={2.6} />
          <Way d={up} color={INFO} />
          {[0, 1].map((k) => (
            <circle key={k} r="4.5" fill={INFO} className="scene-packet" style={{ offsetPath: `path("${up}")`, animationDuration: "2.6s", animationDelay: `${0.6 + k * 1.3 + i * 0.3}s` }} />
          ))}
        </g>
      ))}
      {!isSmall &&
        floors.map(([x, y], i) => (
          <Tag key={NAMES[i]} at={[x, y + half * 0.98 + (isWide ? 8 : 6)]} color={i === 1 ? ACCENT : undefined}>
            {NAMES[i]}
          </Tag>
        ))}
    </Picture>
  );
}

const SYSTEMS: { name: string; sprite: SpriteName; unit: number }[] = [
  { name: "ERP", sprite: "workstation", unit: 13 },
  { name: "MES", sprite: "server", unit: 11.5 },
  { name: "SCADA", sprite: "panel", unit: 12 },
];

function SystemPicture({ index, className }: { index: number; className: string }) {
  const { sprite, unit } = SYSTEMS[index];
  return (
    <svg viewBox="0 0 90 76" aria-hidden="true" className={className}>
      <Machine name={sprite} at={[45, 56]} unit={unit} />
    </svg>
  );
}

/* 1. Who knows the answer? The last question needs two systems. */
const QUESTION_PHASES = [3600, 3600, 3600, 3600, 3600, 5000];

export function WhoKnows({ lang, playing }: { lang: Lang; playing: boolean }) {
  const t = articleSceneText[lang].questions;
  const [picked, setPicked] = useState<number | null>(null);
  const { phase } = usePhase(QUESTION_PHASES, playing && picked === null);
  const chosen = picked ?? phase;
  const { answers } = t.items[chosen];

  return (
    <div className="space-y-4">
      <Choices label={t.label} names={t.items.map(({ question }) => question)} chosen={chosen} onChoose={setPicked} />
      <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
        {SYSTEMS.map(({ name }, i) => {
          const answer = answers[i];
          return (
            <section
              key={name}
              aria-label={name}
              className={`flex items-center gap-3 rounded-xl border bg-(--color-surface) p-3 transition-[border-color,box-shadow,opacity] duration-500 sm:flex-col sm:p-4 sm:text-center ${
                answer ? "border-(--color-accent) shadow-[0_0_24px_var(--color-accent-soft)]" : "border-(--color-border) opacity-55"
              }`}
            >
              <SystemPicture index={i} className="w-18 shrink-0 sm:w-28" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-(--color-text)">{name}</p>
                <p key={answer} className={`mt-0.5 min-h-10 text-sm sm:min-h-15 ${answer ? "scene-pop font-medium text-(--color-text)" : ""}`}>
                  {answer || t.other}
                </p>
              </div>
            </section>
          );
        })}
      </div>
      <p className="px-10 text-center text-xs">{t.note}</p>
    </div>
  );
}

/* 2. The article's example: 1,000 ordered, 1,040 cycles = 1,000 good + 25 scrap + 15 empty */
const GOOD = 1000;
const SCRAP = 25;
const EMPTY = 15;
const [DOWN, MAKING] = [0, 1];
const ORDER_PHASES = [2600, 2600, 6500];

type Value = { name: string; value: string; color?: string };

export function OrderFlow({ lang, playing }: { lang: Lang; playing: boolean }) {
  const t = articleSceneText[lang].orderflow;
  const [mode, setMode] = useState(0);
  const { phase } = usePhase(ORDER_PHASES, playing);
  const hasMes = mode === 0;
  const isBack = phase > MAKING;
  const number = (value: number) => new Intl.NumberFormat(lang === "tr" ? "tr-TR" : "en-US").format(value);
  /** Nothing yet, then the value, or a question mark if only MES would know it */
  const result = (value: string, needsMes = true) => (!isBack ? "–" : hasMes || !needsMes ? value : "?");

  const rows: Value[][] = [
    [
      { name: t.ordered, value: number(GOOD) },
      { name: t.stock, value: result(number(GOOD)), color: ACCENT },
      { name: t.consumed, value: result(number(GOOD + SCRAP)), color: ACCENT },
      hasMes ? { name: t.batch, value: result("P-207") } : { name: t.received, value: result(number(GOOD + SCRAP + EMPTY), false), color: INFO },
    ],
    [
      { name: t.good, value: result(number(GOOD)), color: ACCENT },
      { name: t.scrap, value: result(String(SCRAP)), color: DANGER },
      { name: t.empty, value: result(String(EMPTY)), color: WARNING },
      { name: t.batch, value: result("P-207") },
    ],
    [{ name: t.cycles, value: phase >= MAKING ? number(GOOD + SCRAP + EMPTY) : "–", color: INFO }],
  ];

  return (
    <div className="space-y-4">
      <Choices label={t.label} names={t.modes} chosen={mode} onChoose={setMode} />
      <div>
        {rows.map((values, i) => {
          const isOff = i === 1 && !hasMes;
          return (
            <div key={SYSTEMS[i].name}>
              {i > 0 && (
                <svg viewBox="0 0 60 30" aria-hidden="true" className="ml-4 block h-7 w-14 sm:ml-8">
                  <path d="M20 0V30" stroke={ACCENT} strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />
                  <path d="M40 0V30" stroke={INFO} strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />
                  {phase === DOWN && <circle r="5" fill={ACCENT} className="scene-packet" style={{ offsetPath: 'path("M20 0V30")', animationDuration: "1.3s" }} />}
                  {isBack && <circle r="5" fill={INFO} className="scene-packet" style={{ offsetPath: 'path("M40 30V0")', animationDuration: "1.3s" }} />}
                </svg>
              )}
              <section
                aria-label={SYSTEMS[i].name}
                className={`flex items-center gap-3 rounded-xl border p-3 transition-colors duration-500 sm:gap-5 ${isOff ? "border-dashed border-(--color-warning)" : "border-(--color-border) bg-(--color-surface)"}`}
              >
                <div className={`w-16 shrink-0 text-center transition-opacity duration-500 sm:w-24 ${isOff ? "opacity-30" : ""}`}>
                  <SystemPicture index={i} className="w-full" />
                  <p className="text-sm font-semibold text-(--color-text)">{SYSTEMS[i].name}</p>
                </div>
                <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
                  {values.map(({ name, value, color }) => {
                    const isUnknown = value === "?";
                    return (
                      <div key={name} className="min-w-0">
                        <dt className="text-xs leading-tight">{name}</dt>
                        <dd key={value} className="scene-pop font-heading text-lg font-bold tabular-nums sm:text-xl" style={{ color: isUnknown ? WARNING : value === "–" ? "var(--color-text-muted)" : (color ?? "var(--color-text)") }}>
                          {isUnknown ? <span role="img" aria-label={t.unknown}>?</span> : value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
            </div>
          );
        })}
      </div>
      <p key={mode} className="scene-pop min-h-15 px-8 text-center text-sm font-medium text-(--color-text) sm:min-h-10">
        {t.results[mode]}
      </p>
    </div>
  );
}
