import { useState } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { floorAt, Tiles } from "../iso";
import { Sprite, WallScreen } from "../Sprite";
import type { Lang } from "../text";
import { ACCENT, DANGER, floorWay, Machine, Packets, Picture, Way, WARNING, type Spot } from "./parts";
import { articleSceneText } from "./text";

// The scenes of the article about OEE

const percent = (value: number, lang: Lang, maximumFractionDigits = 1) => new Intl.NumberFormat(lang === "tr" ? "tr-TR" : "en-US", { style: "percent", maximumFractionDigits }).format(value);

/* The numbers of the article's example */
const PLANNED = 450;
const START = { stopped: 60, made: 351, faulty: 7 };
const OEE = (START.made - START.faulty) / PLANNED;

/** A machine, its products on the belt and the OEE on the wall */
export function OeeCover({ lang, isSmall = false }: { lang: Lang; isSmall?: boolean }) {
  const isWide = useMediaQuery("(min-width: 640px)") && !isSmall;
  const view: Spot = isWide ? [720, 330] : [360, 300];
  const unit = isWide ? 16 : 10.5;
  const [machine, belt, screen, person]: Spot[] = isWide ? [[120, 112], [285, 207], [545, 190], [420, 288]] : [[62, 92], [165, 162], [285, 150], [235, 262]];
  const reach = unit * 4.6;
  const lift = unit * 1.55;
  const ride = `M${belt[0] - reach} ${belt[1] - reach * 0.5774 - lift}L${belt[0] + reach} ${belt[1] + reach * 0.5774 - lift}`;
  const way = floorWay(belt, screen, true);
  return (
    <Picture view={view} className="h-full">
      <Tiles />
      <Way d={way} />
      <Packets d={way} />
      <Machine name="cnc" at={machine} unit={unit} />
      <Sprite name="conveyor-right" {...floorAt(...belt)} unit={unit} />
      {[0, 1, 2].map((i) => (
        <g key={i} className="scene-packet" style={{ offsetPath: `path("${ride}")`, animationDuration: "5.4s", animationDelay: `${i * 1.8}s` }}>
          <Sprite name="parcel" x={0} y={0} unit={unit * 0.8} />
        </g>
      ))}
      <WallScreen {...floorAt(...screen)} unit={unit * 1.6}>
        <circle cx="50" cy="31" r="22" fill="none" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="6" />
        <circle cx="50" cy="31" r="22" fill="none" stroke={ACCENT} strokeWidth="6" strokeLinecap="round" pathLength="1" strokeDasharray={`${OEE} 1`} transform="rotate(-90 50 31)" />
        <text x="50" y="35.500" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ececea">{percent(OEE, lang, 0)}</text>
      </WallScreen>
      <Sprite name="operator" {...floorAt(...person)} unit={unit * 1.05} />
    </Picture>
  );
}

/* 1. Two lines with the same OEE for different reasons */
const STRIP = 25;
const LINES = [
  { color: DANGER, rates: [0.72, 0.99, 0.98], stops: [5, 6, 7, 8, 16, 17, 18], height: 100 },
  { color: WARNING, rates: [0.98, 0.73, 0.98], stops: [] as number[], height: 73 },
];

export function SameOee({ lang }: { lang: Lang }) {
  const t = articleSceneText[lang].lines;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {LINES.map(({ color, rates, stops, height }, line) => {
        const name = t.names[line];
        const worst = rates.indexOf(Math.min(...rates));
        return (
          <div key={name} className="rounded-xl border border-(--color-border) bg-(--color-surface) p-4">
            <div className="flex items-baseline justify-between text-(--color-text)">
              <p className="font-semibold">{name}</p>
              <p className="font-heading text-2xl font-bold">{percent(rates.reduce((a, b) => a * b), lang, 0)}</p>
            </div>
            <div aria-hidden="true" className="relative mt-3 flex h-20 overflow-hidden items-end gap-0.5 border-b border-(--color-border)">
              {Array.from({ length: STRIP }, (_, i) => {
                const isStopped = stops.includes(i);
                return (
                  <span
                    key={i}
                    className="article-rise flex-1 rounded-t-sm"
                    style={{ height: isStopped ? "8%" : `${height}%`, background: isStopped ? DANGER : height < 100 ? WARNING : ACCENT, animationDelay: `${i * 0.05}s` }}
                  />
                );
              })}
              <span className="article-sweep absolute inset-y-0 left-0 w-full border-l-2 border-(--color-text)" />
            </div>
            <p className="mt-3 text-sm font-medium" style={{ color }}>{t.loss}: {t.losses[line]}</p>
            <dl className="mt-2 space-y-1 text-sm">
              {t.rates.map((rate, i) => (
                <div key={rate} className="flex justify-between">
                  <dt>{rate}</dt>
                  <dd className="font-semibold tabular-nums" style={{ color: i === worst ? color : "var(--color-text)" }}>{percent(rates[i], lang)}</dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}
    </div>
  );
}

/* 2. The article's example, with sliders */
export function OeeCalculator({ lang }: { lang: Lang }) {
  const { calculator: t, lines } = articleSceneText[lang];
  const rateOf = (index: number, value: number) => `${lines.rates[index]} ${percent(value, lang)}`;
  const [{ stopped, made, faulty }, setValues] = useState(START);
  const running = PLANNED - stopped;
  const good = made - faulty;
  // A change to one value keeps the others possible: no more parts than minutes, no more faulty parts than parts
  const change = (next: Partial<typeof START>) =>
    setValues((now) => {
      const all = { ...now, ...next };
      const parts = Math.min(all.made, PLANNED - all.stopped);
      return { ...all, made: parts, faulty: Math.min(all.faulty, parts) };
    });

  const bars = [
    { name: t.bars[0], value: PLANNED, unit: t.minutes, of: PLANNED, rate: "" },
    { name: t.bars[1], value: running, unit: t.minutes, of: PLANNED, rate: rateOf(0, running / PLANNED) },
    { name: t.bars[2], value: made, unit: t.parts, of: running, rate: rateOf(1, made / running) },
    { name: t.bars[3], value: good, unit: t.parts, of: made, rate: rateOf(2, good / made) },
  ];
  const sliders = [
    { name: t.sliders[0], unit: t.minutes, value: stopped, min: 0, max: 240, set: (value: number) => change({ stopped: value }) },
    { name: t.sliders[1], unit: t.parts, value: made, min: 100, max: running, set: (value: number) => change({ made: value }) },
    { name: t.sliders[2], unit: t.parts, value: faulty, min: 0, max: 100, set: (value: number) => change({ faulty: value }) },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_13rem]">
      <ul className="space-y-3">
        {bars.map(({ name, value, unit, of, rate }) => (
          <li key={name}>
            <p className="mb-1 flex flex-wrap justify-between gap-x-3 text-sm">
              <span className="font-medium text-(--color-text)">{name}: {value} {unit}</span>
              <span>{rate}</span>
            </p>
            <span aria-hidden="true" className="relative block h-5 overflow-hidden rounded-md bg-(--color-surface)">
              {/* What the previous bar still had and this one lost */}
              <span className="absolute inset-y-0 left-0 rounded-md bg-(--color-danger)/35 transition-[width] duration-300" style={{ width: `${(of / PLANNED) * 100}%` }} />
              <span className="absolute inset-y-0 left-0 rounded-md bg-(--color-accent) transition-[width] duration-300" style={{ width: `${(value / PLANNED) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center justify-center rounded-xl border border-(--color-border) bg-(--color-surface) p-4 text-center">
        <svg viewBox="0 0 120 120" role="img" aria-label={`OEE ${percent(good / PLANNED, lang)}`} className="w-32">
          <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-scene-line)" strokeWidth="11" />
          <circle cx="60" cy="60" r="50" fill="none" stroke={ACCENT} strokeWidth="11" strokeLinecap="round" pathLength="1" strokeDasharray={`${good / PLANNED} 1`} transform="rotate(-90 60 60)" style={{ transition: "stroke-dasharray .3s" }} />
          <text x="60" y="68" textAnchor="middle" fontSize="23" fontWeight="700" fill="var(--color-text)" className="font-heading">{percent(good / PLANNED, lang)}</text>
        </svg>
        <p className="mt-2 text-sm font-semibold text-(--color-text)">OEE</p>
      </div>
      <div className="grid gap-x-6 md:col-span-2 md:grid-cols-3">
        {sliders.map(({ name, unit, value, min, max, set }) => (
          <label key={name} className="text-sm">
            <span className="flex justify-between font-medium text-(--color-text)">
              {name} <span className="tabular-nums">{value} {unit}</span>
            </span>
            <input type="range" min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value))} className="h-11 w-full cursor-pointer" style={{ accentColor: ACCENT }} />
          </label>
        ))}
      </div>
    </div>
  );
}
