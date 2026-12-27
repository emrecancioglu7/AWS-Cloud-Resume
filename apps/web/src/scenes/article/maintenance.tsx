import { useState } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { floorAt, Tiles } from "../iso";
import { Sprite, WallScreen } from "../Sprite";
import type { Lang } from "../text";
import { usePhase } from "../usePhase";
import { ACCENT, Choices, DANGER, floorWay, Machine, Packets, Picture, Way, WARNING, type Spot } from "./parts";
import { articleSceneText } from "./text";

// The scenes of the article about the data for predictive maintenance. All curves are made up.

const toLine = (points: readonly (readonly [number, number])[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

/** A motor with two sensors, and its trend on the wall */
export function HealthCover({ isSmall = false }: { isSmall?: boolean }) {
  const isWide = useMediaQuery("(min-width: 640px)") && !isSmall;
  const view: Spot = isWide ? [720, 330] : [360, 300];
  const [motor, screen, person]: Spot[] = isWide ? [[200, 190], [545, 175], [390, 290]] : [[98, 180], [272, 130], [215, 262]];
  const unit = isWide ? 30 : 17;
  const way = floorWay(motor, screen);
  const sensors: Spot[] = [[motor[0] - unit * 1.7, motor[1] - unit * 2.5], [motor[0] + unit * 1.55, motor[1] - unit * 1.15]];
  return (
    <Picture view={view} className="h-full">
      <Tiles />
      <Way d={way} />
      <Packets d={way} count={3} />
      <Machine name="motor" at={motor} unit={unit} />
      {sensors.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 1.3].map((delay) => (
            <circle key={delay} r={unit * 0.95} fill="none" stroke={i ? WARNING : ACCENT} strokeWidth="2.5" className="article-wave" style={{ animationDelay: `${delay}s` }} />
          ))}
          <circle r={unit * 0.27} fill={i ? WARNING : ACCENT} stroke="var(--color-surface)" strokeWidth="2.5" />
        </g>
      ))}
      <WallScreen {...floorAt(...screen)} unit={isWide ? 25 : 16}>
        <path d="M6 24H94" stroke={DANGER} strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M6 48L18 45L28 49L40 44L52 46L62 40L72 36L82 25L92 13" fill="none" stroke={WARNING} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="92" cy="13" r="4" fill={DANGER} className="scene-blink" />
      </WallScreen>
      <Sprite name="mechanic" {...floorAt(...person)} unit={isWide ? 17 : 11.5} />
    </Picture>
  );
}

/* 1. The same worn part under three ways of maintenance */
const LIVES = [10, 7, 11, 8, 9, 10, 7]; // how long each part would last
const SPAN = 32;
const REPAIR = 1.8; // an unplanned stop lasts longer than a planned one
const PERIOD = 5.5;
const WARN_AT = 0.32;
const healthAt = (age: number, life: number) => 1 - (age / life) ** 3;

function runStrategy(strategy: number) {
  const curves: { points: [number, number][]; end: number }[] = [];
  const stops: { from: number; to: number }[] = [];
  let time = 0;
  let changes = 0;
  for (const life of LIVES) {
    if (time >= SPAN) break;
    const age = strategy === 0 ? life : strategy === 1 ? PERIOD : life * Math.cbrt(1 - WARN_AT);
    const end = Math.min(time + age, SPAN);
    curves.push({ points: Array.from({ length: 25 }, (_, i) => [time + ((end - time) * i) / 24, healthAt(((end - time) * i) / 24, life)]), end });
    if (time + age < SPAN) {
      changes++;
      if (strategy === 0) stops.push({ from: end, to: Math.min(end + REPAIR, SPAN) });
    }
    time = end + (strategy === 0 ? REPAIR : 0.35);
  }
  return { curves, stops, changes };
}
const RUNS = [0, 1, 2].map(runStrategy); // reactive, preventive, predictive
const STRATEGY_PHASES = RUNS.map(() => 5500);

export function Strategies({ lang, playing }: { lang: Lang; playing: boolean }) {
  const t = articleSceneText[lang].strategies;
  const [picked, setPicked] = useState<number | null>(null);
  const { phase } = usePhase(STRATEGY_PHASES, playing && picked === null);
  const chosen = picked ?? phase;
  const { curves, stops, changes } = RUNS[chosen];
  const isWide = useMediaQuery("(min-width: 640px)");
  const [width, height] = isWide ? [640, 230] : [340, 210];
  const x = (time: number) => 12 + (time / SPAN) * (width - 24);
  const y = (health: number) => 34 + (1 - health) * (height - 66);
  const color = [DANGER, WARNING, ACCENT][chosen];

  return (
    <div className="space-y-4">
      <Choices label={t.label} names={t.items.map(([name]) => name)} chosen={chosen} onChoose={setPicked} />
      <Picture view={[width, height]} label={`${t.items[chosen][0]}: ${t.stops} ${stops.length}, ${t.changes} ${changes}`}>
        <text x="12" y="18" fontSize="13" fill="var(--color-text-muted)">{t.condition}</text>
        <text x={width - 12} y={height - 6} textAnchor="end" fontSize="13" fill="var(--color-text-muted)">{t.time}</text>
        <path d={`M12 ${y(0)}H${width - 12}`} stroke="var(--color-scene-line)" strokeWidth="1.5" />
        <g key={chosen}>
          {stops.map(({ from, to }) => (
            <rect key={from} x={x(from)} y={y(1)} width={x(to) - x(from)} height={y(0) - y(1)} rx="3" fill={DANGER} opacity="0.3" className="scene-pop" />
          ))}
          {chosen === 2 && <path d={`M12 ${y(WARN_AT)}H${width - 12}`} stroke={WARNING} strokeWidth="1.5" strokeDasharray="6 5" />}
          {curves.map(({ points, end }, i) => (
            <g key={i}>
              <path d={toLine(points.map(([time, health]) => [x(time), y(health)] as const))} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" pathLength="1" strokeDasharray="1" className="scene-draw" style={{ animationDuration: "0.7s", animationDelay: `${i * 0.55}s` }} />
              {end < SPAN && (
                <g className="scene-pop" style={{ animationDelay: `${i * 0.55 + 0.6}s` }}>
                  <circle cx={x(end)} cy={y(points[24][1])} r="6.5" fill="var(--color-surface)" stroke={color} strokeWidth="3" />
                </g>
              )}
            </g>
          ))}
        </g>
      </Picture>
      <dl className="grid grid-cols-2 gap-3 text-center text-sm">
        {[[t.stops, stops.length], [t.changes, changes]].map(([name, value]) => (
          <div key={name} className="rounded-xl bg-(--color-surface) px-3 py-2">
            <dt>{name}</dt>
            <dd className="font-heading text-2xl font-bold text-(--color-text)">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="min-h-15 px-10 text-center text-sm font-medium text-(--color-text) sm:min-h-10">{t.items[chosen][1]}</p>
    </div>
  );
}

/* 2. Where to put the limit: low = false alarms, high = little time left */
const WEAR_FROM = 36;
const FAILURE = 56;
const SPIKES: Record<number, number> = { 14: 24, 27: 17 }; // a heavy load, no wear
const SERIES = Array.from({ length: FAILURE + 1 }, (_, day) => 22 + 3 * Math.sin(day * 1.7) + 2 * Math.sin(day * 0.9) + (SPIKES[day] ?? 0) + (day > WEAR_FROM ? 72 * ((day - WEAR_FROM) / (FAILURE - WEAR_FROM)) ** 2 : 0));

export function ThresholdTrial({ lang }: { lang: Lang }) {
  const t = articleSceneText[lang].threshold;
  const [limit, setLimit] = useState(38);
  const isWide = useMediaQuery("(min-width: 640px)");
  const [width, height] = isWide ? [640, 230] : [340, 220];
  const x = (day: number) => 12 + (day / 60) * (width - 24);
  const y = (value: number) => height - 24 - (value / 100) * (height - 44);
  const falseAlarms = Object.keys(SPIKES).filter((day) => SERIES[Number(day)] > limit).length;
  const found = SERIES.findIndex((value, day) => day > WEAR_FROM && value > limit);
  const left = FAILURE - found;
  const verdict = falseAlarms > 0 ? t.low : left < 5 ? t.high : t.balanced;
  const isGood = falseAlarms === 0 && left >= 5;

  return (
    <div className="space-y-4">
      <Picture view={[width, height]} label={`${t.limit} ${limit}: ${t.falseAlerts} ${falseAlarms}, ${t.left} ${t.days(left)}`}>
        <rect x={x(FAILURE)} y={y(100)} width={x(60) - x(FAILURE)} height={y(0) - y(100)} rx="4" fill={DANGER} opacity="0.25" />
        <text x={x(FAILURE) - 6} y={y(100) + 12} textAnchor="end" fontSize="13" fontWeight="600" fill={DANGER}>{t.failure}</text>
        <rect x={x(found)} y={y(100)} width={x(FAILURE) - x(found)} height={y(0) - y(100)} fill={ACCENT} opacity="0.1" />
        <path d={`M12 ${y(0)}H${width - 12}`} stroke="var(--color-scene-line)" strokeWidth="1.5" />
        <path d={toLine(SERIES.map((value, day) => [x(day), y(value)] as const))} fill="none" stroke="var(--color-text)" strokeWidth="2.5" strokeLinejoin="round" pathLength="1" strokeDasharray="1" className="scene-draw" />
        <path d={`M12 ${y(limit)}H${width - 12}`} stroke={WARNING} strokeWidth="2" strokeDasharray="7 5" />
        <text x="14" y={y(limit) - 7} fontSize="13" fontWeight="600" fill={WARNING}>{t.limit}</text>
        {Object.keys(SPIKES).map(Number).filter((day) => SERIES[day] > limit).map((day) => (
          <circle key={day} cx={x(day)} cy={y(SERIES[day])} r="7" fill={DANGER} stroke="var(--color-surface-2)" strokeWidth="2" className="scene-pop" />
        ))}
        <circle cx={x(found)} cy={y(SERIES[found])} r="7" fill={ACCENT} stroke="var(--color-surface-2)" strokeWidth="2" />
        <text x={width - 12} y={height - 5} textAnchor="end" fontSize="13" fill="var(--color-text-muted)">{t.day}</text>
      </Picture>
      <label className="mx-auto flex max-w-md items-center gap-4 text-sm font-medium text-(--color-text)">
        {t.slider}
        <input type="range" min={32} max={85} value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="h-11 min-w-0 flex-1 cursor-pointer" style={{ accentColor: WARNING }} />
      </label>
      <dl className="grid grid-cols-2 gap-3 text-center text-sm">
        {([[t.falseAlerts, String(falseAlarms), falseAlarms === 0], [t.left, t.days(left), left >= 5]] as const).map(([name, value, isFine]) => (
          <div key={name} className="rounded-xl bg-(--color-surface) px-3 py-2">
            <dt>{name}</dt>
            <dd className="font-heading text-2xl font-bold" style={{ color: isFine ? ACCENT : DANGER }}>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="min-h-15 px-4 text-center text-sm font-medium sm:min-h-6" style={{ color: isGood ? ACCENT : "var(--color-text)" }}>{verdict}</p>
    </div>
  );
}
