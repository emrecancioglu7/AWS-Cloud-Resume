import type { ReactNode } from "react";
import { IsoPlane, iso, isoPath, isoPoints } from "./iso";
import { Press, Sprite, WeldingRobot } from "./Sprite";
import { BUILT, SCENARIOS, SPREAD } from "./securityStory";
import { sceneText, type Lang } from "./text";

const ACCENT = "var(--color-accent)";
const DANGER = "var(--color-danger)";
const INFO = "var(--color-info)";
const WARNING = "var(--color-warning)";
const MUTED = "var(--color-text-muted)";

// The floor along x: production cells, operations, DMZ, then the outside. A lane at y = 130 connects them.
const DEPTH = 260;
const LANE = 130;
const WIDTH = 492;
const SLAB = 9;
const concrete = (percent: number) => `color-mix(in srgb, ${MUTED} ${percent}%, var(--color-surface))`;
const ZONES = [
  { x: 0, w: 200, color: ACCENT, pin: [100, 8, 74] },
  { x: 212, w: 160, color: INFO, pin: [292, 8, 96] },
  { x: 384, w: 108, color: WARNING, pin: [438, 8, 78] },
] as const;
const WALLS = [206, 378, 498];
const CELLS = [8, 152]; // y of the two cells, each 100 deep
const CLOUD = 610;

type Kind = "robot" | "press" | "furnace" | "workstation" | "server" | "storage" | "edge";
// Same order as `devices` in the texts. x and y are the middle of the machine; `front` is how far it reaches down.
const DEVICES: { kind: Kind; x: number; y: number; zone: number; front: number }[] = [
  { kind: "robot", x: 42, y: 64, zone: 0, front: 22 },
  { kind: "press", x: 158, y: 42, zone: 0, front: 24 },
  { kind: "furnace", x: 52, y: 184, zone: 0, front: 32 },
  { kind: "workstation", x: 150, y: 204, zone: 0, front: 20 },
  { kind: "server", x: 244, y: 40, zone: 1, front: 14 },
  { kind: "storage", x: 344, y: 36, zone: 1, front: 16 },
  { kind: "edge", x: 292, y: 206, zone: 1, front: 16 },
  { kind: "server", x: 456, y: 30, zone: 2, front: 14 },
];
const MACHINE_UNIT = 13;
const COMPUTER = 3;

const LANE_Z = 6;
const lane = (from: number, to: number) => isoPath([[from, LANE, LANE_Z], [to, LANE, LANE_Z]]);
const PATHS = {
  robotOut: isoPath([[74, 64, LANE_Z], [74, LANE, LANE_Z], [226, LANE, LANE_Z]]),
  toServer: isoPath([[226, LANE, LANE_Z], [250, LANE, LANE_Z], [250, 74, LANE_Z]]),
  toDatabase: isoPath([[226, LANE, LANE_Z], [326, LANE, LANE_Z], [326, 74, LANE_Z]]),
  toCloud: isoPath([[292, 190, LANE_Z], [292, LANE, LANE_Z], [CLOUD - 20, LANE, LANE_Z]]),
  attack: lane(CLOUD - 10, 512),
  attackIn: isoPath([[CLOUD - 10, LANE, LANE_Z], [74, LANE, LANE_Z], [74, 70, LANE_Z]]),
  virusUp: isoPath([[150, 186, LANE_Z], [180, 156, LANE_Z]]),
  virusOut: isoPath([[150, 210, LANE_Z], [198, 222, LANE_Z]]),
};
const links = DEVICES.map(({ x, y }) => isoPath([[150, 204, 10], [x, y, 10]]));

function Device({ kind, x, y, isStill }: { kind: Kind; x: number; y: number; isStill: boolean }) {
  const place = { x, y, unit: MACHINE_UNIT };
  if (kind === "robot") return <WeldingRobot {...place} isStill={isStill} />;
  if (kind === "press") return <Press {...place} isStill={isStill} />;
  return <Sprite name={kind} {...place} />;
}

/** A pane of safety glass between two zones */
function Glass({ x, y, w, d, h, color, isSolid = false }: { x: number; y: number; w: number; d: number; h: number; color: string; isSolid?: boolean }) {
  return (
    <g stroke={color} strokeWidth="1.2" strokeLinejoin="round" fill={color}>
      <polygon points={isoPoints([[x, y + d], [x + w, y + d], [x + w, y + d, h], [x, y + d, h]])} fillOpacity={isSolid ? 0.6 : 0.22} />
      <polygon points={isoPoints([[x + w, y], [x + w, y + d], [x + w, y + d, h], [x + w, y, h]])} fillOpacity={isSolid ? 0.5 : 0.14} />
      <polygon points={isoPoints([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]])} fillOpacity={isSolid ? 0.9 : 0.6} />
    </g>
  );
}

function Pin({ at, number, isLit, scale }: { at: readonly [number, number, number]; number: number; isLit: boolean; scale: number }) {
  const [x, y] = iso(...at);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 16V32" stroke="var(--color-text)" strokeWidth="1.5" />
      <circle r="16" fill={isLit ? ACCENT : "var(--color-surface)"} stroke={ACCENT} strokeWidth="2.5" />
      <text y="6.5" textAnchor="middle" fontSize="18" fontWeight="700" fill={isLit ? "var(--color-bg)" : "var(--color-text)"}>
        {number}
      </text>
    </g>
  );
}

const Packets = ({ path, color = ACCENT, count = 3 }: { path: string; color?: string; count?: number }) => (
  <g>
    <path d={path} fill="none" stroke={color} strokeWidth="2" strokeDasharray="3 6" opacity="0.8" />
    {Array.from({ length: count }, (_, i) => (
      <circle key={i} r="6" fill={color} className="scene-packet" style={{ offsetPath: `path("${path}")`, animationDuration: "1.8s", animationDelay: `${i * 0.6}s` }} />
    ))}
  </g>
);

const Intruder = ({ path, repeat = false }: { path: string; repeat?: boolean }) => (
  <g>
    <path d={path} fill="none" stroke={DANGER} strokeWidth="2" strokeDasharray="3 6" opacity="0.8" />
    <path d="M-8 -8L8 8M8 -8L-8 8" stroke={DANGER} strokeWidth="5" strokeLinecap="round" className="security-intruder" style={{ offsetPath: `path("${path}")`, animationIterationCount: repeat ? "infinite" : 1 }} />
  </g>
);

function Blocked({ at }: { at: readonly [number, number, number] }) {
  const [x, y] = iso(...at);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="24" fill="none" stroke={DANGER} strokeWidth="3" className="scene-halo" />
      <g className="scene-pop">
        <path d="M0 -20L17 -13V0C17 11 9 18 0 22C-9 18 -17 11 -17 0V-13Z" fill="var(--color-surface)" stroke={DANGER} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-6 -5L6 7M6 -5L-6 7" stroke={DANGER} strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </g>
  );
}

type SecuritySceneProps = {
  lang: Lang;
  /** How much of the network's protection stands, 0 to BUILT */
  built: number;
  isSecured: boolean;
  /** Null until the network is built */
  scenario: number | null;
  phase: number;
  /** The measure the visitor points at; the other zones step back */
  active: number | null;
  /** The measure whose sign is lit: the one pointed at, or the one at work */
  current: number | null;
  /** Phones: larger signs and only the labels of the devices that matter right now */
  isCompact: boolean;
  onActivate: (index: number | null) => void;
};

export default function SecurityScene({ lang, built, isSecured, scenario, phase, active, current, isCompact, onActivate }: SecuritySceneProps) {
  const t = sceneText[lang].security;
  const id = scenario === null ? null : SCENARIOS[scenario].id;
  const shows = (stage: number) => isSecured && built >= stage;
  // Recovery (4) has no zone of its own, so it dims nothing
  const lit = (i: number) => ({ opacity: active === null || active === 4 || active === i ? 1 : 0.3, transition: "opacity .35s" });
  const hover = (i: number) => ({
    onPointerEnter: (e: { pointerType: string }) => e.pointerType === "mouse" && onActivate(i),
    onPointerLeave: () => onActivate(null),
  });
  const pinScale = isCompact ? 1.6 : 1;

  // Trouble: one computer with the measures, everything without them
  const isSpreading = !isSecured && phase >= 1 && (id === "attack" || id === "virus");
  const isInfected = (i: number) => isSpreading || (id === "virus" && i === COMPUTER && (!isSecured || phase < 2));
  const isAttacked = id === "attack"; // the outer wall is red only then
  const isRecovered = id === "virus" && isSecured && phase === 2;
  const involved: Record<string, number[]> = { data: phase === 0 ? [0] : phase === 1 ? [4] : [6, 7], attack: isSecured ? [] : [0], virus: [COMPUTER] };

  const device = (i: number): ReactNode => {
    const { kind, x, y, zone } = DEVICES[i];
    return (
      <g key={i} style={lit(zone)} {...hover(zone)}>
        <Device kind={kind} x={x} y={y} isStill={isInfected(i)} />
        {isInfected(i) && (
          <g className="security-infect" style={{ animationDelay: `${isSpreading && phase === 1 && !(id === "virus" && i === COMPUTER) ? SPREAD[i] : 0}s` }}>
            <g transform={`translate(${iso(x, y).join(" ")})`} fill="none" stroke={DANGER} strokeWidth="2.5">
              <ellipse rx="50" ry="29" fill={DANGER} fillOpacity="0.2" className="scene-blink" />
            </g>
            <g filter="url(#security-alarm)"><Device kind={kind} x={x} y={y} isStill /></g>
          </g>
        )}
      </g>
    );
  };

  const label = (i: number) => {
    const { x, y, front } = DEVICES[i];
    if (isCompact && !(id && involved[id].includes(i))) return null;
    const [cx, cy] = iso(x, y);
    const size = isCompact ? 29 : 15;
    const width = t.devices[i].length * size * 0.56 + 14;
    const top = cy + front;
    return (
      <g key={i} pointerEvents="none">
        <rect x={cx - width / 2} y={top} width={width} height={size * 1.4} rx="5" fill="var(--color-surface)" opacity="0.88" />
        <text x={cx} y={top + size * 1.03} textAnchor="middle" fontSize={size} fontWeight="600" fill={isInfected(i) && !isSpreading ? DANGER : "var(--color-text)"}>{t.devices[i]}</text>
      </g>
    );
  };

  const wall = (i: number, part: "far" | "near") =>
    shows(BUILT) && (
      <g key={`${i}${part}`} style={lit(3)} {...hover(3)}>
        <g className="platform-drop" style={{ animationDelay: `${i * 0.15}s` }}>
          <Glass x={WALLS[i] - 2} y={part === "far" ? 0 : 154} w={4} d={106} h={30} color={i === 2 && isAttacked ? DANGER : INFO} />
        </g>
      </g>
    );
  // The firewalls stand over the lane as gates: open for known traffic, closed for the rest
  const gate = (i: number, part: "back" | "front") => {
    const isClosed = isAttacked && i === 2;
    const color = isClosed ? DANGER : id === "data" && phase >= i ? ACCENT : INFO;
    const [cx, cy] = iso(WALLS[i], LANE, 45);
    return (
      shows(BUILT) && (
        <g key={`gate${i}`} style={lit(3)} {...hover(3)}>
          <g className="platform-drop" style={{ animationDelay: `${i * 0.15}s` }}>
            {part === "back" && isClosed && <Glass x={WALLS[i] - 2} y={114} w={4} d={32} h={38} color={DANGER} isSolid />}
            <Sprite name={`firewall-${part}`} x={WALLS[i]} y={LANE} unit={MACHINE_UNIT} />
            {part === "front" && (
              <>
                <path transform={`translate(${cx} ${cy})`} d="M0 -13L11 -9V0C11 7 6 12 0 15C-6 12 -11 7 -11 0V-9Z" fill={color} stroke="var(--color-surface)" strokeWidth="2" strokeLinejoin="round" />
                <path transform={`translate(${cx} ${cy})`} d={isClosed ? "M-4 -4L4 5M4 -4L-4 5" : "M-5 0l4 4l6 -8"} fill="none" stroke="var(--color-surface)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </>
            )}
          </g>
        </g>
      )
    );
  };
  const cellWall = (y: number) =>
    shows(1) && (
      <g key={y} style={lit(0)} className="platform-drop">
        <Glass x={8} y={y} w={52} d={3} h={16} color={ACCENT} />
        <Glass x={90} y={y} w={102} d={3} h={16} color={ACCENT} />
      </g>
    );

  return (
    <svg viewBox="-240 -72 725 495" role="img" aria-label={t.label} className="block h-full w-full select-none">
      {/* One flat floor, until the zones divide it */}
      <filter id="security-alarm">
        <feFlood floodColor={DANGER} floodOpacity="0.55" />
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
      <polygon points={isoPoints([[0, DEPTH], [WIDTH, DEPTH], [WIDTH, DEPTH, -SLAB], [0, DEPTH, -SLAB]])} fill={concrete(34)} />
      <polygon points={isoPoints([[WIDTH, 0], [WIDTH, DEPTH], [WIDTH, DEPTH, -SLAB], [WIDTH, 0, -SLAB]])} fill={concrete(22)} />
      <polygon points={isoPoints([[0, 0], [WIDTH, 0], [WIDTH, DEPTH], [0, DEPTH]])} fill={concrete(13)} stroke={isSecured ? "none" : DANGER} strokeWidth="1.5" strokeDasharray="8 7" />
      <IsoPlane><path d={`${Array.from({ length: 11 }, (_, i) => `M${(i + 1) * 41} 0V${DEPTH}`).join("")}${Array.from({ length: 5 }, (_, i) => `M0 ${(i + 1) * 43.3}H${WIDTH}`).join("")}`} stroke={MUTED} strokeWidth="0.8" opacity="0.18" /></IsoPlane>
      {ZONES.map((zone, i) =>
        shows(i + 1) && (
          <g key={zone.x} style={lit(i)} {...hover(i)}>
            <g className="scene-pop">
              <polygon points={isoPoints([[zone.x, 0], [zone.x + zone.w, 0], [zone.x + zone.w, DEPTH], [zone.x, DEPTH]])} fill={zone.color} fillOpacity="0.09" stroke={zone.color} strokeWidth="1.5" />
              {i === 0 && <IsoPlane>{CELLS.map((y) => <rect key={y} x="8" y={y} width="184" height="100" rx="6" fill="none" stroke={ACCENT} strokeWidth="1.5" strokeDasharray="6 5" />)}</IsoPlane>}
            </g>
          </g>
        ),
      )}
      <path d={lane(20, CLOUD - 20)} stroke="var(--color-scene-line)" strokeWidth="2" strokeDasharray="3 6" />

      {/* From the back to the front: the viewer looks along falling x and y */}
      {[0, 1].map(device)}
      {cellWall(108)}
      {cellWall(148)}
      {[2, 3].map(device)}
      {wall(0, "far")}{gate(0, "back")}{wall(0, "near")}
      {[4, 5, 6].map(device)}
      {wall(1, "far")}{gate(1, "back")}{wall(1, "near")}
      {device(7)}
      {wall(2, "far")}{gate(2, "back")}{wall(2, "near")}

      <g transform={`translate(${iso(CLOUD, LANE).join(" ")})`}>
        <path d="M-34 16a18 18 0 0 1 2 -36a26 26 0 0 1 49 -4a21 21 0 0 1 13 40Z" fill="var(--color-surface-2)" stroke={INFO} strokeWidth="2" />
        <text y={isCompact ? 44 : 36} x="-2" textAnchor="middle" fontSize={isCompact ? 27 : 16} fontWeight="600" fill="var(--color-text)">{t.outside}</text>
      </g>

      {/* The permitted data passes between the legs of the firewalls */}
      <g key={`packets${id}${phase}${isSecured}`} pointerEvents="none">
        {id === "data" && (
          <>
            {phase === 0 && <Packets path={PATHS.robotOut} />}
            {phase === 1 && isSecured && <><Packets path={PATHS.toServer} /><Packets path={PATHS.toDatabase} /></>}
            {phase === 2 && <Packets path={PATHS.toCloud} color={INFO} />}
            {phase === 1 && !isSecured && <Packets path={isoPath([[74, 64, LANE_Z], [74, LANE, LANE_Z], [CLOUD - 20, LANE, LANE_Z]])} color={WARNING} />}
          </>
        )}
      </g>
      {[0, 1, 2].map((i) => gate(i, "front"))}
      {DEVICES.map((_, i) => label(i))}
      <g key={`${id}${phase}${isSecured}`} pointerEvents="none">
        {id === "attack" && (
          <>
            {phase === 0 && <Intruder path={PATHS.attack} />}
            {phase === 1 && (isSecured ? <Blocked at={[508, LANE, 0]} /> : <Intruder path={PATHS.attackIn} />)}
          </>
        )}
        {id === "virus" && phase === 1 && isSecured && (
          <>
            <Intruder path={PATHS.virusUp} repeat />
            <Intruder path={PATHS.virusOut} repeat />
            <Blocked at={[182, 148, 34]} />
            <Blocked at={[206, 224, 40]} />
          </>
        )}
        {id === "virus" && phase === 1 && !isSecured && links.map((path, i) => i !== COMPUTER && <Packets key={i} path={path} color={DANGER} count={1} />)}
        {isRecovered && (
          <g transform={`translate(${iso(143, 204, 58).join(" ")}) scale(${pinScale})`}>
            <g className="scene-pop">
              <circle r="15" fill={ACCENT} />
              <path d="M-6 0l4 5l9 -10" fill="none" stroke="var(--color-bg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        {!isSecured && phase === 2 && (
          <g transform={`translate(${iso(246, LANE, 60).join(" ")}) scale(${isCompact ? 1.5 : 1})`}>
            <g className="scene-pop">
              <rect x="-104" y="-22" width="208" height="42" rx="21" fill={DANGER} />
              <text y="6" textAnchor="middle" fontSize="19" fontWeight="700" fill="var(--color-bg)">{t.stopped}</text>
            </g>
          </g>
        )}
      </g>

      {isSecured && ZONES.map((zone, i) => built > i && <g key={zone.x} className="scene-pop"><Pin at={zone.pin} number={i + 1} isLit={current === i} scale={pinScale} /></g>)}
      {shows(BUILT) && <g className="scene-pop"><Pin at={[498, 8, 74]} number={4} isLit={current === 3} scale={pinScale} /></g>}
      {shows(BUILT) && <g className="scene-pop"><Pin at={[14, 246, 44]} number={5} isLit={current === 4} scale={pinScale} /></g>}
    </svg>
  );
}
