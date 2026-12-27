import { useState } from "react";
import { Check, TriangleAlert, Unplug } from "lucide-react";
import { connectionMethods } from "../../data/articles";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { floorAt, iso, Tiles } from "../iso";
import { Sprite, WallScreen, type SpriteName } from "../Sprite";
import { usePhase } from "../usePhase";
import { ACCENT, Choices, DANGER, floorWay, Machine, Packets, Picture, Tag, Way, WARNING, type Spot } from "./parts";

// The scenes of the article about collecting data from old PLCs

/* 1. Which way fits which machine; one case per row of the article's table */
const CASES: { machine: SpriteName; tag: string; /** Something stands between the machine and the screen */ hasGateway: boolean }[] = [
  { machine: "cnc", tag: "OPC UA", hasGateway: false },
  { machine: "press-back", tag: "Ağ geçidi", hasGateway: true },
  { machine: "motor", tag: "Seri → Ethernet", hasGateway: true },
  { machine: "furnace", tag: "Giriş modülü", hasGateway: true },
  { machine: "panel", tag: "Yeni pano", hasGateway: false },
];
const CASE_SECONDS = CASES.map(() => 4500);
const [, METHOD, CHANGE] = connectionMethods.head;

export function ConnectionMethods({ playing }: { playing: boolean }) {
  const [picked, setPicked] = useState<number | null>(null);
  const { phase } = usePhase(CASE_SECONDS, playing && picked === null);
  const chosen = picked ?? phase;
  const isWide = useMediaQuery("(min-width: 640px)");
  const { machine, tag, hasGateway } = CASES[chosen];
  const [, method, change] = connectionMethods.rows[chosen];
  const hasSensor = chosen === 3;
  const isRenewed = chosen === 4;

  const view: Spot = isWide ? [640, 250] : [340, 250];
  const [from, middle, to]: Spot[] = isWide ? [[115, 150], [325, 165], [530, 140]] : [[62, 95], [165, 175], [272, 120]];
  const unit = isWide ? 16 : 10.5;
  const first = floorWay(from, hasGateway ? middle : to);
  const second = floorWay(middle, to, true);

  return (
    <div className="space-y-4">
      <Choices label="Makinenin durumu" names={connectionMethods.rows.map(([name]) => name)} chosen={chosen} onChoose={setPicked} />
      <Picture view={view} label={`${connectionMethods.rows[chosen][0]}: ${method}`}>
        <Tiles />
        <g key={chosen}>
          <Way d={first} color={hasGateway ? WARNING : ACCENT} />
          <Packets d={first} kind={hasGateway ? "raw" : "ok"} seconds={chosen === 2 ? 4.5 : 2.6} />
          {hasGateway && (
            <>
              <Way d={second} />
              <Packets d={second} seconds={2.4} />
            </>
          )}
          <g className="scene-pop">
            <Machine name={machine} at={from} unit={unit} />
          </g>
          {isRenewed && <Sprite name="mechanic" {...floorAt(from[0] + unit * 4.5, from[1] + unit * 2.2)} unit={unit} />}
          {hasSensor && (
            <g transform={`translate(${from[0] + unit * 0.6} ${from[1] - unit * 1.2})`}>
              <circle r={unit * 0.9} fill="none" stroke={ACCENT} strokeWidth="2" className="article-wave" />
              <circle r={unit * 0.42} fill={ACCENT} stroke="var(--color-surface)" strokeWidth="2" />
            </g>
          )}
          {hasGateway && (
            <g className="scene-pop">
              <Sprite name="edge" {...floorAt(...middle)} unit={unit * 0.95} />
            </g>
          )}
          <WallScreen {...floorAt(...to)} unit={unit * 1.25}>
            <path d="M8 44L22 36L36 40L50 24L64 30L78 16L92 22" fill="none" stroke={ACCENT} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" className="scene-draw" />
          </WallScreen>
          <Tag at={hasGateway ? [middle[0], middle[1] + unit * 3.6] : isWide ? [325, 215] : [165, 205]} color={ACCENT}>
            {tag}
          </Tag>
        </g>
      </Picture>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {[[METHOD, method], [CHANGE, change]].map(([name, value]) => (
          <div key={name} className="min-h-21 rounded-xl bg-(--color-surface) px-4 py-3">
            <dt className="text-xs">{name}</dt>
            <dd className="mt-1 font-semibold text-(--color-text)">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* 2. One value on its way: raw, scaled, with a meaning; then the connection breaks and comes back */
const VALUE_PHASES = [1800, 1800, 2400, 3200, 3600];
const [RAW, SCALED, NAMED, BROKEN] = [0, 1, 2, 3];
const VALUE_STEPS = [
  "PLC belleğinde yalnızca bir tam sayı var.",
  "Ağ geçidi ölçeği uygular: 718 × 0,1 = 71,8.",
  "Değer; adı, birimi, zamanı ve kalitesiyle yayınlanır.",
  "Bağlantı koptu: son değer artık güncel sayılmaz.",
  "Bağlantı geri geldi: değer yeniden güvenilir.",
];

export function ValueStory({ playing }: { playing: boolean }) {
  const { phase } = usePhase(VALUE_PHASES, playing);
  const isBroken = phase === BROKEN;
  const card = "flex flex-1 items-center gap-4 rounded-xl border bg-(--color-surface) p-4 transition-colors duration-500 md:flex-col md:justify-between md:text-center";
  const line = (isOn: boolean, isCut = false) => (
    <span aria-hidden="true" className="relative mx-auto h-6 w-0.5 shrink-0 self-center md:mx-0 md:h-0.5 md:w-8" style={{ background: isCut ? DANGER : isOn ? ACCENT : "var(--color-scene-line)", transition: "background .5s" }}>
      {isCut && <Unplug size={20} className="scene-pop absolute top-1/2 left-1/2 -mt-2.5 -ml-2.5 rounded bg-(--color-surface-2) text-(--color-danger)" />}
    </span>
  );
  const picture = (name: SpriteName, at: Spot, unit: number) => (
    <svg viewBox="0 0 100 76" aria-hidden="true" className="h-16 w-20 shrink-0 md:h-24 md:w-32">
      <Machine name={name} at={at} unit={unit} isStill={isBroken} />
    </svg>
  );
  const fields = [
    { name: "ad", value: "pres/sicaklik" },
    { name: "deger", value: "71,8" },
    { name: "birim", value: "°C" },
    { name: "kalite", value: isBroken ? "belirsiz" : "iyi" },
  ];

  return (
    <div role="img" aria-label="Animasyon: PLC'deki ham 718 değeri ölçeklenir, birim ve kalite bilgisiyle yayınlanır; bağlantı koptuğunda kalitesi belirsiz olur.">
      <div className="flex flex-col md:flex-row md:items-stretch">
        <div className={`${card} ${phase === RAW ? "border-(--color-warning)" : "border-(--color-border)"}`}>
          {picture("press-back", [42, 52], 9)}
          <div>
            <p className="text-xs">PLC belleği</p>
            <p className="font-mono text-3xl font-bold text-(--color-warning)">718</p>
          </div>
        </div>
        {line(phase >= SCALED, isBroken)}
        <div className={`${card} ${phase === SCALED ? "border-(--color-accent)" : "border-(--color-border)"}`}>
          {picture("edge", [40, 58], 10)}
          <div>
            <p className="text-xs">Ağ geçidi</p>
            <p className={`font-mono text-3xl font-bold transition-opacity duration-500 ${phase >= SCALED ? "text-(--color-accent)" : "text-(--color-text-muted) opacity-30"}`}>× 0,1</p>
          </div>
        </div>
        {line(phase >= NAMED)}
        <div className={`${card} ${isBroken ? "border-(--color-danger)" : phase >= NAMED ? "border-(--color-accent)" : "border-(--color-border)"}`}>
          <dl className="w-full space-y-1.5 text-left font-mono text-sm">
            {fields.map(({ name, value }, i) => (
              <div key={name} className={`flex justify-between gap-3 rounded-md bg-(--color-surface-2) px-3 py-1.5 transition-[opacity,translate] duration-500 ${phase >= NAMED ? "" : "translate-y-1 opacity-20"}`} style={{ transitionDelay: phase === NAMED ? `${i * 0.25}s` : "0s" }}>
                <dt>{name}</dt>
                <dd className={`font-semibold transition-colors duration-500 ${i === 3 ? (isBroken ? "text-(--color-danger)" : "text-(--color-accent)") : isBroken && i === 1 ? "text-(--color-text-muted)" : "text-(--color-text)"}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p key={phase} className="scene-pop mt-4 flex min-h-12 items-center justify-center gap-2 px-10 text-center text-sm font-medium text-(--color-text) sm:min-h-6">
        {isBroken ? <TriangleAlert size={16} className="shrink-0 text-(--color-danger)" /> : <Check size={16} className="shrink-0 text-(--color-accent)" />}
        {VALUE_STEPS[phase]}
      </p>
    </div>
  );
}

/* 3. The same PLC, open to the office network and behind a gateway and a firewall */
const NETWORK_PHASES = [5000, 6000];
const NETWORK = ["Doğrudan ağa bağlı", "Ağ geçidi ve güvenlik duvarı"];
const NETWORK_TEXT = ["Aynı ağdaki her cihaz PLC'ye ulaşabilir.", "Veri dışarı çıkar, istenmeyen istek güvenlik duvarında durur."];

export function ProtectedPlc({ playing }: { playing: boolean }) {
  const [picked, setPicked] = useState<number | null>(null);
  const { phase } = usePhase(NETWORK_PHASES, playing && picked === null);
  const chosen = picked ?? phase;
  const isSafe = chosen === 1;
  const isWide = useMediaQuery("(min-width: 640px)");
  const view: Spot = isWide ? [640, 300] : [340, 300];
  const unit = isWide ? 15 : 10;
  // Everything stands on one straight line of the tiles, so that the packets pass through the gate
  const [startX, startY, length] = isWide ? [140, 88, 330] : [56, 78, 226];
  const along = (part: number): Spot => [startX + length * part, startY + length * part * 0.5774];
  const plc = along(0);
  const gateway = along(0.36);
  const wall = along(0.68);
  const office = along(1);
  const way = (a: Spot, b: Spot) => `M${a.join(" ")}L${b.join(" ")}`;
  const [shieldX, shieldY] = iso(floorAt(...wall).x, floorAt(...wall).y, unit * 3.7);

  return (
    <div className="space-y-4">
      <Choices label="PLC'nin bağlantısı" names={NETWORK} chosen={chosen} onChoose={setPicked} />
      <Picture view={view} label={`${NETWORK[chosen]}: ${NETWORK_TEXT[chosen]}`}>
        <Tiles />
        <g key={chosen}>
          <Way d={way(plc, office)} color={isSafe ? ACCENT : DANGER} />
          {!isSafe && <ellipse cx={plc[0]} cy={plc[1]} rx={unit * 5} ry={unit * 2.8} fill={DANGER} opacity="0.16" className="scene-blink" style={{ animationDuration: "2s" }} />}
          {isSafe && <Sprite name="firewall-back" {...floorAt(...wall)} unit={unit} />}
          {isSafe ? (
            <>
              <Packets d={way(plc, gateway)} kind="raw" seconds={1.8} />
              <Packets d={way(gateway, office)} seconds={3} />
              <Packets d={way(office, wall)} kind="bad" count={1} seconds={2.4} />
            </>
          ) : (
            <Packets d={way(office, plc)} kind="bad" count={3} seconds={3.2} />
          )}
          <Machine name="panel" at={plc} unit={unit * 1.1} />
          {isSafe && (
            <>
              <g className="scene-pop">
                <Sprite name="edge" {...floorAt(...gateway)} unit={unit * 0.85} />
              </g>
              <g className="scene-pop">
                <Sprite name="firewall-front" {...floorAt(...wall)} unit={unit} />
                <g transform={`translate(${shieldX} ${shieldY})`}>
                  <path d="M0 -13L11 -9V0C11 7 6 12 0 15C-6 12 -11 7 -11 0V-9Z" fill={ACCENT} stroke="var(--color-surface)" strokeWidth="2" strokeLinejoin="round" />
                  <path d="M-5 0l4 4l6 -8" fill="none" stroke="var(--color-surface)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              </g>
            </>
          )}
          <Machine name="workstation" at={office} unit={unit * 1.1} />
          <Tag at={[plc[0], plc[1] + unit * 3.4]} color={isSafe ? ACCENT : DANGER} size={13}>PLC</Tag>
          <Tag at={[office[0] + unit * 0.5, office[1] - unit * 5.6]} size={13}>Ofis ağı</Tag>
        </g>
      </Picture>
      <p key={chosen} className="scene-pop min-h-12 px-10 text-center text-sm font-medium text-(--color-text) sm:min-h-6">
        {NETWORK_TEXT[chosen]}
      </p>
    </div>
  );
}
