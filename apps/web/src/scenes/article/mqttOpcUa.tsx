import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, CircleHelp } from "lucide-react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { floorAt, Tiles } from "../iso";
import { Sprite, WallScreen } from "../Sprite";
import type { Lang } from "../text";
import { usePhase } from "../usePhase";
import { ACCENT, Choices, floorWay, Machine, Packets, Picture, Tag, Way, WARNING, type Spot } from "./parts";
import { articleSceneText } from "./text";

// The scenes of the article about MQTT and OPC UA

/* Cover: one OPC UA connection from the machine to the gateway, then MQTT to everyone who needs the data */
type Layout = Record<"view" | "machine" | "gateway" | "broker" | "opcUa" | "mqtt", Spot> & { targets: [Spot, Spot, Spot]; unit: number };
const WIDE: Layout = {
  view: [720, 330],
  machine: [85, 104],
  gateway: [225, 184.8],
  broker: [390, 175],
  targets: [[545, 78], [648, 168], [548, 268]],
  opcUa: [112, 188],
  mqtt: [392, 258],
  unit: 14,
};
const TALL: Layout = {
  view: [360, 300],
  machine: [46, 74],
  gateway: [118, 115.6],
  broker: [198, 160],
  targets: [[272, 62], [316, 150], [262, 246]],
  opcUa: [58, 142],
  mqtt: [190, 222],
  unit: 9,
};

export function ProtocolsCover({ isSmall = false }: { isSmall?: boolean }) {
  const isWide = useMediaQuery("(min-width: 640px)") && !isSmall;
  const { view, machine, gateway, broker, targets, opcUa, mqtt, unit } = isWide ? WIDE : TALL;
  const first = `M${machine.join(" ")}L${gateway.join(" ")}`;
  const second = floorWay(gateway, broker);
  const last = targets.map((target, i) => floorWay(broker, target, i !== 2));
  const [workstation, screen, agent] = targets;
  return (
    <Picture view={view} className="h-full">
      <Tiles />
      <ellipse cx={broker[0]} cy={broker[1]} rx={unit * 6} ry={unit * 3.2} fill={ACCENT} opacity="0.1" />
      <ellipse cx={broker[0]} cy={broker[1]} rx={unit * 6} ry={unit * 3.2} fill="none" stroke={ACCENT} strokeWidth="1.5" className="article-wave" />
      <Way d={first} color={WARNING} isDashed={false} />
      <Packets d={first} kind="raw" seconds={2.4} />
      {[second, ...last].map((d, i) => (
        <g key={d}>
          <Way d={d} />
          <Packets d={d} seconds={i ? 2.6 : 2.2} />
        </g>
      ))}
      <Machine name="cnc" at={machine} unit={unit} />
      <Machine name="workstation" at={workstation} unit={unit * 1.05} />
      <Sprite name="edge" {...floorAt(...gateway)} unit={unit * 0.95} />
      <WallScreen {...floorAt(...screen)} unit={unit * 1.25}>
        <path d="M8 44L22 36L36 40L50 24L64 30L78 16L92 22" fill="none" stroke={ACCENT} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" className="scene-draw" />
      </WallScreen>
      <Sprite name="racks" {...floorAt(...broker)} unit={unit * 1.1} />
      <Machine name="agent" at={agent} unit={unit * 1.15} />
      {!isSmall && (
        <>
          <Tag at={opcUa} color={WARNING}>OPC UA</Tag>
          <Tag at={mqtt} color={ACCENT}>MQTT</Tag>
        </>
      )}
    </Picture>
  );
}

/* 1. The same value as it arrives over OPC UA, and as an MQTT message without and with an agreed format */
const FORMAT_PHASES = [4500, 6000];
const [NUMBER_ONLY, AGREED] = [0, 1];

export function PayloadFormats({ lang, playing }: { lang: Lang; playing: boolean }) {
  const t = articleSceneText[lang].payload;
  const [picked, setPicked] = useState<number | null>(null);
  const { phase } = usePhase(FORMAT_PHASES, playing && picked === null);
  const chosen = picked ?? phase;
  const [value, , time, quality] = t.values;
  const sides = [
    { title: "OPC UA", message: t.opcUaMessage, known: [value, null, time, quality], unknown: t.ifDefined },
    { title: "MQTT", message: chosen === AGREED ? t.agreedMessage : [value], known: chosen === AGREED ? t.values : [value, null, null, null], unknown: t.unknown },
  ];

  return (
    <div className="space-y-4">
      <Choices label={t.label} names={t.formats} chosen={chosen} onChoose={setPicked} />
      <div className="grid gap-3 sm:grid-cols-2">
        {sides.map(({ title, message, known, unknown }, side) => {
          const isRaw = side === 1 && chosen === NUMBER_ONLY;
          return (
            <section key={title} aria-label={title} className={`rounded-xl border bg-(--color-surface) p-4 transition-colors duration-500 ${isRaw ? "border-(--color-warning)" : "border-(--color-accent)"}`}>
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-(--color-text)">{title}</p>
                <svg key={chosen} viewBox="0 0 150 44" aria-hidden="true" className="h-11 w-36 shrink-0">
                  <Way d="M34 30H112" color={isRaw ? WARNING : ACCENT} />
                  <Packets d="M34 30H112" kind={isRaw ? "raw" : "ok"} seconds={1.8} />
                  <Machine name="cnc" at={[20, 30]} unit={5} />
                  <Machine name="workstation" at={[128, 30]} unit={6} />
                </svg>
              </div>
              <pre key={message.join()} className={`scene-pop mt-3 min-h-38 ${side ? "flex" : "hidden sm:flex"} flex-col justify-center rounded-lg bg-(--color-surface-2) px-3 py-2 font-mono text-[0.8125rem] leading-relaxed text-(--color-text)`}>{message.join("\n")}</pre>
              <p className="mt-3 text-xs">{t.receiver}</p>
              <dl className="mt-1 grid grid-cols-2 gap-x-4 text-sm sm:grid-cols-1">
                {t.fields.map((field, i) => (
                  <div key={field} className="border-t border-(--color-border) py-1.5 sm:flex sm:items-center sm:justify-between sm:gap-3">
                    <dt>{field}</dt>
                    <dd key={known[i]} className={`scene-pop flex items-center gap-1.5 font-semibold ${known[i] ? "text-(--color-text)" : isRaw ? "text-(--color-warning)" : "font-normal"}`} style={{ animationDelay: `${i * 0.15}s` }}>
                      {known[i] ?? unknown}
                      {known[i] ? <Check size={15} aria-hidden="true" className="text-(--color-accent)" /> : <CircleHelp size={15} aria-hidden="true" />}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>
      <p key={chosen} className="scene-pop min-h-16 px-10 text-center text-sm font-medium text-(--color-text) sm:min-h-6">
        {t.results[chosen]}
      </p>
    </div>
  );
}

/* 2. How many connections the machine has to serve, by the number of systems that use its data */
const MAX = 10;
const TEXT_COUNT = 5; // SCADA, maintenance, MES, reporting and the AI model in the text beside it
const VIEW: Spot = [200, 190];
const MACHINE: Spot = [34, 104];
const BROKER: Spot = [104, 95];

export function ReaderCount({ lang, playing }: { lang: Lang; playing: boolean }) {
  const t = articleSceneText[lang].readers;
  const prefersReducedMotion = useReducedMotion();
  const [picked, setPicked] = useState<number | null>(null);
  const [grown, setGrown] = useState(1);
  const count = picked ?? (prefersReducedMotion ? TEXT_COUNT : grown);

  useEffect(() => {
    if (!playing || prefersReducedMotion || picked !== null || grown >= TEXT_COUNT) return;
    const id = setTimeout(() => setGrown(grown + 1), 1100);
    return () => clearTimeout(id);
  }, [playing, prefersReducedMotion, picked, grown]);

  const readers = Array.from({ length: count }, (_, i): Spot => [182, 95 + (i - (count - 1) / 2) * 18]);
  const line = ([ax, ay]: Spot, [bx, by]: Spot) => `M${ax} ${ay}L${bx} ${by}`;
  const start: Spot = [MACHINE[0] + 14, 95];
  const sides = [
    { title: t.sides[0], links: count, color: count > 1 ? WARNING : ACCENT, lines: readers.map((spot) => line(start, spot)), hasBroker: false },
    { title: t.sides[1], links: 1, color: ACCENT, lines: [line(start, BROKER), ...readers.map((spot) => line(BROKER, spot))], hasBroker: true },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {sides.map(({ title, links, color, lines, hasBroker }) => (
          <div key={title} className="text-center">
            <p className="text-sm font-semibold text-(--color-text)">{title}</p>
            <Picture view={VIEW} label={t.describe(title, count, links)} className="mx-auto max-w-72">
              {lines.map((d, i) => (
                <g key={`${count}-${i}`}>
                  <path d={d} fill="none" stroke={color} strokeWidth="1.75" opacity="0.6" />
                  <circle r="3.5" fill={color} className="scene-packet" style={{ offsetPath: `path("${d}")`, animationDuration: "2s", animationDelay: `${hasBroker && i ? 0.7 : i * 0.12}s` }} />
                </g>
              ))}
              <Machine name="cnc" at={MACHINE} unit={8} />
              {hasBroker && (
                <>
                  <circle cx={BROKER[0]} cy={BROKER[1]} r="27" fill="var(--color-surface)" stroke={ACCENT} strokeWidth="2.5" />
                  <text x={BROKER[0]} y={BROKER[1] + 5.5} textAnchor="middle" fontSize="16" fontWeight="700" fill={ACCENT}>MQTT</text>
                </>
              )}
              {readers.map(([x, y]) => (
                <circle key={y} cx={x} cy={y} r="7" fill="var(--color-surface)" stroke={color} strokeWidth="2.5" />
              ))}
            </Picture>
            <p className="font-heading text-3xl font-bold tabular-nums" style={{ color }}>{links}</p>
            <p className="text-sm">{t.unit}</p>
          </div>
        ))}
      </div>
      <label className="mx-auto flex max-w-md items-center gap-4 text-sm font-medium text-(--color-text)">
        {t.systems}
        <input type="range" min={1} max={MAX} value={count} onChange={(e) => setPicked(Number(e.target.value))} className="h-11 min-w-0 flex-1 cursor-pointer" style={{ accentColor: ACCENT }} />
        <span className="w-6 text-right font-heading text-lg tabular-nums">{count}</span>
      </label>
    </div>
  );
}
