import { useState } from "react";
import { Check, X } from "lucide-react";
import { purdueLevels } from "../../data/articleTables";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { Tiles } from "../iso";
import type { SpriteName } from "../Sprite";
import type { Lang } from "../text";
import { usePhase } from "../usePhase";
import { ACCENT, Choices, DANGER, Machine, Packets, Picture, Plate, Shield, Tag, Way, type Spot } from "./parts";
import { articleSceneText } from "./text";

// The scenes of the article about segmenting an OT network

const straight = (a: Spot, b: Spot) => `M${a.join(" ")}L${b.join(" ")}`;
const between = ([ax, ay]: Spot, [bx, by]: Spot, part = 0.5): Spot => [ax + (bx - ax) * part, ay + (by - ay) * part];

/** Four areas around the buffer zone, with a check on every way */
export function ZonesCover({ isSmall = false }: { isSmall?: boolean }) {
  const isWide = useMediaQuery("(min-width: 640px)") && !isSmall;
  const [view, center, dx, unit]: [Spot, Spot, number, number] = isWide ? [[720, 330], [360, 188], 176, 13] : [[360, 300], [180, 168], 116, 9];
  const dy = dx * 0.5774;
  const areas: { name: SpriteName; at: Spot }[] = [
    { name: "workstation", at: [center[0] - dx, center[1] - dy] },
    { name: "robot-base", at: [center[0] + dx, center[1] - dy] },
    { name: "press-back", at: [center[0] - dx, center[1] + dy] },
    { name: "cnc", at: [center[0] + dx, center[1] + dy] },
  ];
  const size = unit * 3.1;
  return (
    <Picture view={view} className="h-full">
      <Tiles />
      {areas.map(({ at }, i) => (
        <g key={i}>
          <Plate at={at} size={size} color={i === 0 ? "var(--color-info)" : ACCENT} />
          <Way d={straight(at, center)} color={i === 0 ? "var(--color-info)" : ACCENT} />
          {i > 0 && <Packets d={straight(at, center)} seconds={2.8 + i * 0.3} />}
        </g>
      ))}
      <Packets d={straight(center, areas[0].at)} seconds={3} />
      <Packets d={straight(areas[0].at, between(areas[0].at, center, 0.56))} kind="bad" count={1} seconds={2.6} />
      <Plate at={center} size={size} />
      <Machine name="workstation" at={areas[0].at} unit={unit} />
      <Machine name="robot-base" at={areas[1].at} unit={unit} />
      <Machine name="server" at={center} unit={unit * 1.15} />
      <Machine name="press-back" at={areas[2].at} unit={unit * 0.9} />
      <Machine name="cnc" at={areas[3].at} unit={unit * 0.9} />
      {areas.map(({ at }, i) => (
        <Shield key={i} at={between(at, center, 0.56)} scale={isWide ? 1 : 0.8} isBlocking={i === 0} />
      ))}
    </Picture>
  );
}

/* 1. The same infected computer in a flat and in a segmented network */
const CELLS: SpriteName[][] = [
  ["workstation", "screen", "server"],
  ["robot-base", "press-back", "panel"],
  ["cnc", "motor", "panel"],
];
const SPREAD_PHASES = [7000, 6000];

export function Spread({ lang, playing }: { lang: Lang; playing: boolean }) {
  const t = articleSceneText[lang].spread;
  const [picked, setPicked] = useState<number | null>(null);
  const { phase, cycle } = usePhase(SPREAD_PHASES, playing && picked === null);
  const chosen = picked ?? phase;
  const isSplit = chosen === 1;
  const isWide = useMediaQuery("(min-width: 640px)");
  const view: Spot = isWide ? [640, 300] : [340, 330];
  const unit = isWide ? 9 : 7;
  const centers: Spot[] = isWide ? [[125, 120], [325, 215], [515, 105]] : [[90, 88], [245, 150], [110, 250]];
  const places = centers.map(([x, y]) => [[x - unit * 4.2, y], [x + unit * 3.6, y - unit * 2.3], [x + unit * 3.4, y + unit * 2.7]] as Spot[]);
  const all = CELLS.flat().length;
  const hit = isSplit ? CELLS[0].length : all;

  return (
    <div className="space-y-4">
      <Choices label={t.label} names={t.networks} chosen={chosen} onChoose={setPicked} />
      <Picture view={view} label={t.describe(t.networks[chosen], all, hit)}>
        <Tiles />
        <g key={`${chosen}${cycle}`}>
          {[[0, 1], [1, 2]].map(([a, b]) => (
            <g key={a}>
              <Way d={straight(centers[a], centers[b])} color={isSplit ? ACCENT : DANGER} />
              {!isSplit && <Packets d={straight(centers[a], centers[b])} kind="bad" seconds={2.4} />}
            </g>
          ))}
          {isSplit && <Packets d={straight(centers[0], between(centers[0], centers[1]))} kind="bad" count={1} seconds={2.4} />}
          {centers.map((center, i) => (
            <Plate key={i} at={center} size={unit * 6.2} color={isSplit ? (i === 0 ? DANGER : ACCENT) : "var(--color-text-muted)"} isDashed={!isSplit} />
          ))}
          {places.map((spots, cell) =>
            spots.map(([x, y], i) => (
              <g key={`${cell}${i}`}>
                {(!isSplit || cell === 0) && (
                  <g className="scene-pop" style={{ animationDelay: `${(cell * 3 + i) * 0.5 + 0.3}s` }}>
                    <ellipse cx={x} cy={y} rx={unit * 3.3} ry={unit * 1.9} fill={DANGER} fillOpacity="0.35" stroke={DANGER} strokeWidth="1.5" />
                  </g>
                )}
                <Machine name={CELLS[cell][i]} at={[x, y]} unit={unit * (CELLS[cell][i] === "cnc" ? 0.8 : 1)} />
              </g>
            )),
          )}
          {isSplit && [[0, 1], [1, 2]].map(([a, b]) => <Shield key={a} at={between(centers[a], centers[b])} isBlocking={a === 0} />)}
          {centers.map(([x, y], i) => (
            <Tag key={i} at={[x - (isWide ? 0 : 6), y + unit * 7]} size={13} color={isSplit && i > 0 ? ACCENT : DANGER}>{t.cells[i]}</Tag>
          ))}
        </g>
      </Picture>
      <p className="text-center text-sm font-medium text-(--color-text)">
        {t.affected}: <strong className="font-heading text-xl" style={{ color: isSplit ? ACCENT : DANGER }}>{hit}</strong> / {all}
      </p>
    </div>
  );
}

/* 2. May this connection exist? The levels are the rows of the article's table, from the top down. */
const [OFFICE, DMZ, OPERATIONS, SUPERVISION, CONTROL] = [0, 1, 2, 3, 4];
const LINKS = [
  { from: SUPERVISION, to: CONTROL, isAllowed: true },
  { from: OFFICE, to: DMZ, isAllowed: false },
  { from: OPERATIONS, to: OFFICE, isAllowed: true },
  { from: OFFICE, to: CONTROL, isAllowed: true },
];
const LINK_PHASES = LINKS.map(() => 4200);
const ROW = 56;

export function AllowedLinks({ lang, playing }: { lang: Lang; playing: boolean }) {
  const t = articleSceneText[lang].links;
  const { rows } = purdueLevels[lang];
  const [picked, setPicked] = useState<number | null>(null);
  const { phase } = usePhase(LINK_PHASES, playing && picked === null);
  const chosen = picked ?? phase;
  const { from, to, isAllowed } = LINKS[chosen];
  const color = isAllowed ? ACCENT : DANGER;
  const middle = (level: number) => level * ROW + ROW / 2;
  const d = `M20 ${middle(from)}V${middle(to)}`;
  const isOnWay = (level: number) => level >= Math.min(from, to) && level <= Math.max(from, to);
  const Icon = isAllowed ? Check : X;

  return (
    <div className="space-y-4">
      <Choices label={t.label} names={t.items.map(([name]) => name)} chosen={chosen} onChoose={setPicked} />
      <div className="flex gap-2">
        <svg viewBox={`0 0 40 ${ROW * rows.length}`} aria-hidden="true" className="w-10 shrink-0" style={{ height: ROW * rows.length }}>
          <path d={`M20 ${ROW / 2}V${ROW * (rows.length - 0.5)}`} stroke="var(--color-scene-line)" strokeWidth="2" />
          <g key={chosen}>
            <Way d={d} color={color} isDashed={false} />
            <Packets d={d} kind={isAllowed ? "ok" : "bad"} seconds={2} />
            <circle cx="20" cy={middle(from)} r="6" fill="var(--color-surface)" stroke={color} strokeWidth="2.5" />
            {isAllowed ? <circle cx="20" cy={middle(to)} r="6" fill={color} /> : <Shield at={[20, middle(to)]} isBlocking />}
          </g>
        </svg>
        <ol className="min-w-0 flex-1">
          {rows.map(([level, content], i) => (
            <li key={level} className="py-1" style={{ height: ROW }}>
              <div
                className="flex h-full items-center gap-3 rounded-lg border bg-(--color-surface) px-3 text-sm transition-colors duration-300"
                style={{ borderColor: isOnWay(i) ? color : "var(--color-border)", borderStyle: i === DMZ ? "dashed" : "solid" }}
              >
                <span className="w-20 shrink-0 font-semibold text-(--color-text)">{level}</span>
                <span>{content}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p key={chosen} className="scene-pop flex min-h-12 items-center justify-center gap-2 px-8 text-center text-sm font-medium text-(--color-text) sm:min-h-6">
        <Icon size={18} aria-hidden="true" className="shrink-0" style={{ color }} /> {t.items[chosen][1]}
      </p>
    </div>
  );
}
