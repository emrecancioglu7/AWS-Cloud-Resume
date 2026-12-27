import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { FINALE, layerIcons, RETURN } from "./layerIcons";
import { IsoPlane, iso, isoPath, isoPoints } from "./iso";
import { Press, Sprite, WallScreen, WeldingRobot } from "./Sprite";
import { sceneText, type Lang } from "./text";

const SIZE = 200;
const TOP = 3;
const ACCENT = "var(--color-accent)";
const WARNING = "var(--color-warning)";
const DANGER = "var(--color-danger)";
const INFO = "var(--color-info)";
const TEXT = "var(--color-text)";
const SURFACE = "var(--color-surface)";
const CORNERS = isoPoints([[0, 0], [SIZE, 0], [SIZE, SIZE], [0, SIZE]]);

// The floor above the chosen one makes room, the others move closer together.
const gapAbove = (floor: number, focus: number) => (focus === TOP ? 84 : floor === focus ? 160 : 55);
const heightOf = (floor: number, focus: number) => Array.from({ length: floor }, (_, i) => gapAbove(i, focus)).reduce((a, b) => a + b, 0);

// Which bullet of the panel is being pointed at; the parts of the drawing it talks about stay lit.
const Highlight = createContext<number | null>(null);
function Part({ point, children }: { point: number; children: ReactNode }) {
  const highlight = useContext(Highlight);
  const isLit = highlight === point;
  return (
    <g style={{ opacity: highlight === null || isLit ? 1 : 0.15, filter: isLit ? `drop-shadow(0 0 7px ${ACCENT})` : undefined, transition: "opacity .3s" }}>{children}</g>
  );
}

const At = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => <g transform={`translate(${x} ${y})`}>{children}</g>;

type DrawingProps = {
  lang: Lang;
  /** The chosen floor moves (see .layer-live in index.css); the others stand still */
  isLive: boolean;
  /** The decision has come back: someone works on the press, which stands still */
  isServiced: boolean;
};

/** 0: press, CNC and robot. 1: operator panel. 2: meters. */
function Field({ isServiced }: DrawingProps) {
  return (
    <>
      <Part point={2}>
        <Sprite name="meters" x={34} y={86} unit={12} />
      </Part>
      <Part point={0}>
        <Sprite name="cnc" x={146} y={38} />
        <Press x={112} y={110} isStill={isServiced} />
      </Part>
      {isServiced && (
        <g className="scene-pop" style={{ animationDelay: "1.4s" }}>
          <Sprite name="mechanic" x={94} y={140} />
        </g>
      )}
      <Part point={0}>
        <WeldingRobot x={50} y={164} />
      </Part>
      <Part point={1}>
        <Sprite name="panel" x={160} y={172} />
        <Sprite name="operator" x={132} y={184} />
      </Part>
    </>
  );
}

const PARCELS = [0, 1, 2, 3];
/** 0: address structure. 1: tracked parcels. 2: separated network zones. */
function Namespace({ lang, isLive }: DrawingProps) {
  const [plant, line, press, robot] = sceneText[lang].layers.tree;
  const nodes = [[-8, 34, plant], [-70, 64, line], [6, 64, "MES"], [62, 64, "ERP"], [-104, 96, press], [-42, 96, robot]] as const;
  return (
    <>
      <Part point={2}>
        <IsoPlane>
          <rect x="9" y="9" width="126" height="182" rx="8" fill={INFO} fillOpacity="0.06" stroke={INFO} strokeWidth="2" strokeDasharray="7 6" />
          <rect x="144" y="9" width="47" height="182" rx="8" fill={ACCENT} fillOpacity="0.06" stroke={ACCENT} strokeWidth="2" strokeDasharray="7 6" />
        </IsoPlane>
        <Sprite name="edge" x={116} y={172} unit={10.5} />
        <At x={-84} y={140}>
          <path d="M0 -30Q8 -25 16 -25V-12Q15 -2 0 5Q-15 -2 -16 -12V-25Q-8 -25 0 -30Z" fill={SURFACE} stroke={INFO} strokeWidth="2.5" />
          <path d="M-6 -12L-1 -7L7 -17" fill="none" stroke={INFO} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </At>
      </Part>
      <Part point={1}>
        <Sprite name="reader-back" x={167} y={100} unit={12} />
        <Sprite name="conveyor" x={167} y={102} unit={14} />
        <path d={isoPath([[153, 101, 18], [181, 101, 18]])} stroke={ACCENT} strokeWidth="2.5" className="layer-scan" />
        {PARCELS.map((i) => (
          <g key={i} className="plant-belt" style={{ "--start": `${i * 46}px` } as CSSProperties}>
            <Sprite name="parcel" x={167} y={40} z={15.5} unit={9.5} />
          </g>
        ))}
        <Sprite name="reader-front" x={167} y={100} unit={12} />
      </Part>
      {/* The names are cut off by the floor above, so they only show while this floor has room */}
      <Part point={0}>
        <g style={{ opacity: isLive ? 1 : 0, transition: "opacity .4s" }}>
          <path d="M-8 34V49M-70 64V49H62V64M6 49V64M-70 64V80M-104 96V80H-42V96" fill="none" stroke={ACCENT} strokeWidth="1.8" />
          {nodes.map(([x, y, name], i) => (
            <g key={name}>
              <rect x={x - 25} y={y - 11} width="50" height="22" rx="6" fill={i === 0 ? ACCENT : SURFACE} stroke={i === 4 ? WARNING : ACCENT} strokeWidth="1.8" />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="600" fill={i === 0 ? "var(--color-bg)" : TEXT}>
                {name}
              </text>
            </g>
          ))}
        </g>
      </Part>
    </>
  );
}

// Colours on the screens, which are dark in both themes
const [GREEN, AMBER, RED, BLUE, GRID] = ["#34d399", "#fbbf24", "#f87171", "#60a5fa", "#24343f"];

/** 0: rising trend below a limit. 1: energy, measured and forecast. 2: AI agents, with their servers. */
function Model({ isLive }: DrawingProps) {
  return (
    <>
      <Part point={2}>
        <Sprite name="racks" x={58} y={30} />
      </Part>
      <Part point={1}>
        <WallScreen x={148} y={52} unit={16}>
          <path d="M8 54H92" stroke={GRID} strokeWidth="1.5" />
          {[24, 34, 28, 40, 46].map((h, i) => (
            <rect key={i} x={11 + i * 16.5} y={54 - h} width="11" height={h} rx="1.5" fill={i > 2 ? BLUE : GREEN} fillOpacity={i > 2 ? 0.55 : 1} stroke={i > 2 ? BLUE : "none"} strokeDasharray="3 2" className={isLive ? "layer-bar" : undefined} style={{ animationDelay: `${i * 0.12}s` }} />
          ))}
        </WallScreen>
      </Part>
      <Part point={0}>
        <WallScreen x={52} y={112} unit={19}>
          <path d="M8 22H92M8 38H92M8 54H92" stroke={GRID} strokeWidth="1" />
          <path d="M8 12H92" stroke={RED} strokeWidth="1.8" strokeDasharray="5 4" />
          <path d="M8 50L20 46L32 49L44 40L55 37" fill="none" stroke={GREEN} strokeWidth="3.4" strokeLinejoin="round" pathLength={1} strokeDasharray={1} className={isLive ? "scene-draw" : undefined} />
          <path className={isLive ? "scene-pop" : undefined} style={{ animationDelay: "1.9s" }} d="M55 37Q72 32 88 17" fill="none" stroke={AMBER} strokeWidth="3.4" strokeDasharray="5 5" strokeLinecap="round" />
          <circle cx="88" cy="17" r="4.5" fill={AMBER} className="scene-blink" />
        </WallScreen>
      </Part>
      <Part point={2}>
        <path d="M-26 147L63 148.5L-5 175Z" fill="none" stroke={ACCENT} strokeWidth="1.8" strokeDasharray="4 4" className="graph-flow" />
        {[[193, 118], [140, 168], [180, 184]].map(([x, y], i) => (
          <g key={x} className="layer-hover" style={{ animationDelay: `${i * 0.5}s` }}>
            <Sprite name="agent" x={x - 8} y={y - 6} unit={10} />
          </g>
        ))}
      </Part>
    </>
  );
}

/** 0: robot stops for a person. 1: alarm in the control room. 2: departments with their own agents. */
function Decision() {
  return (
    <>
      <Part point={0}>
        <IsoPlane>
          <circle cx="140" cy="54" r="46" fill={DANGER} fillOpacity="0.14" stroke={DANGER} strokeWidth="2.5" strokeDasharray="7 5" />
        </IsoPlane>
        <WeldingRobot x={138} y={54} unit={12} motion="layer-arm-stop" sparkClass="layer-spark-stop" />
        <At x={66} y={34}>
          <g className="layer-stop">
            <path d="M-6 -14H6L14 -6V6L6 14H-6L-14 6V-6Z" fill={DANGER} />
            <path d="M-4 -5V5M4 -5V5" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </At>
        <g className="layer-visitor">
          <Sprite name="visitor" x={178} y={88} />
        </g>
      </Part>
      <Part point={1}>
        <WallScreen x={38} y={80} unit={14}>
          <path d="M50 10Q36 10 36 27V36L30 43H70L64 36V27Q64 10 50 10Z" fill={AMBER} className="scene-blink" />
          <circle cx="50" cy="48" r="5" fill={AMBER} />
          <path d="M10 14H24M10 22H20M10 30H24M76 14H90M80 22H90M76 30H90" stroke={GREEN} strokeWidth="3" />
        </WallScreen>
        <Sprite name="desk" x={54} y={126} unit={11.5} />
      </Part>
      <Part point={2}>
        <Sprite name="engineer" x={122} y={182} />
        <Sprite name="agent" x={142} y={176} unit={9} />
        <Sprite name="technician" x={168} y={156} />
        <Sprite name="agent" x={186} y={150} unit={9} />
      </Part>
    </>
  );
}

const drawings: ((props: DrawingProps) => ReactNode)[] = [Field, Namespace, Model, Decision];
// Where the example event shows on each floor: center of its tag and the point it belongs to
const TAGS = [{ x: 2, y: 10, toX: 2, toY: 49 }, { x: -72, y: 2, toX: -104, toY: 86 }, { x: -64, y: -44, toX: -23, toY: 28 }, { x: -60, y: -21, toX: -38, toY: 10 }];

// Where each bullet's icon sits on its floor
const BADGES = [
  [[128, 30], [-70, 168], [-92, 34]],
  [[46, 30], [92, 136], [-62, 160]],
  [[-116, 40], [112, 30], [64, 172]],
  [[142, 98], [2, 34], [58, 172]],
];
const TAG_TRAVEL = 700; // ms until the event has reached the next floor and turns into what happens there

// A floor with some thickness: concrete in the field, frosted glass above it
const DEPTH = 9;
const LEFT_SIDE = isoPoints([[0, SIZE], [SIZE, SIZE], [SIZE, SIZE, -DEPTH], [0, SIZE, -DEPTH]]);
const RIGHT_SIDE = isoPoints([[SIZE, SIZE], [SIZE, 0], [SIZE, 0, -DEPTH], [SIZE, SIZE, -DEPTH]]);
function Slab({ isConcrete, isActive, color }: { isConcrete: boolean; isActive: boolean; color: string }) {
  const tint = (percent: number) => (isConcrete ? `color-mix(in srgb, var(--color-text-muted) ${percent}%, var(--color-surface))` : `color-mix(in srgb, ${color} ${percent * 0.6}%, var(--color-surface))`);
  return (
    <>
      <polygon points={LEFT_SIDE} fill={tint(34)} />
      <polygon points={RIGHT_SIDE} fill={tint(22)} />
      <polygon points={CORNERS} fill={tint(isConcrete ? 16 : 9)} fillOpacity={isConcrete ? 1 : 0.95} />
      <IsoPlane>
        <path d={Array.from({ length: 4 }, (_, i) => `M${(i + 1) * 40} 0V${SIZE}M0 ${(i + 1) * 40}H${SIZE}`).join("")} stroke="var(--color-text-muted)" strokeWidth="0.8" opacity="0.18" />
        {isConcrete && <path d="M8 78H128M8 78V120" stroke={WARNING} strokeWidth="2.5" fill="none" opacity="0.5" />}
      </IsoPlane>
      <polygon points={CORNERS} fill="none" stroke={color} strokeWidth={isActive ? 2 : 1} strokeOpacity={isActive ? 0.9 : 0.45} />
    </>
  );
}

type LayersSceneProps = {
  lang: Lang;
  /** 0-3: that floor is the chosen one. RETURN: the decision goes back to the field. FINALE: all floors together. */
  phase: number;
  /** The highest floor that stands already; the ones above are only outlined */
  built: number;
  /** Shows what happens without the chosen floor */
  isMissing: boolean;
  highlight: number | null;
  onSelect: (index: number) => void;
};

// Four floors, the field at the bottom, each lowered onto the one below. The chosen floor gets room and lights up.
export default function LayersScene({ lang, phase, built, isMissing, highlight, onSelect }: LayersSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const isReturn = phase === RETURN;
  const isFinale = phase === FINALE;
  const focus = isReturn ? 0 : Math.min(phase, TOP);
  const move: CSSProperties = { transition: prefersReducedMotion ? "none" : "opacity .5s, transform .7s cubic-bezier(.3,1.3,.5,1)" };

  return (
    <svg viewBox="-195 -290 390 500" className="h-full w-full select-none" aria-hidden="true">
      {drawings.map((Drawing, i) => {
        const isActive = isFinale || i === focus;
        const isBuilt = i <= built;
        const isGone = isMissing && i === focus;
        const isDead = isMissing && i > focus;
        const gapBelow = i > 0 ? gapAbove(i - 1, focus) : 0;
        const [labelX, labelY] = iso(0, SIZE);
        const strength = isActive ? 1 : isDead ? 0.1 : isReturn && i === TOP ? 0.65 : 0.3;
        return (
          <g key={i} onClick={() => onSelect(i)} className="cursor-pointer" style={{ ...move, transform: `translateY(${-heightOf(i, focus) + (isDead ? 22 : 0)}px)` }}>
            {/* Outline of a floor that is still to come, or that was taken away */}
            <polygon points={CORNERS} fill="transparent" stroke={isGone ? DANGER : "var(--color-text-muted)"} strokeWidth={isGone ? 2.5 : 1.2} strokeDasharray="7 7" opacity={isGone ? 0.9 : isBuilt ? 0 : 0.45} />
            <g style={{ ...move, opacity: isBuilt && !isGone ? 1 : 0, transform: `translateY(${isBuilt && !isGone ? 0 : -70}px)` }}>
              {/* Data climbing from the floor below; the example event takes the middle, up and later back down */}
              {i > 0 &&
                !isDead &&
                [[30, 170], [100, 100], [170, 30]].map(([x, y], k) => {
                  const [px, py] = iso(x, y);
                  const isEvent = k === 1 && (isReturn || i <= focus);
                  const goesDown = isEvent && isReturn;
                  const color = goesDown ? INFO : isEvent ? WARNING : ACCENT;
                  const d = goesDown ? `M${px} ${py}V${py + gapBelow}` : `M${px} ${py + gapBelow}V${py}`;
                  return (
                    <g key={k}>
                      <path d={d} stroke={color} strokeWidth="1.2" strokeDasharray="2 6" opacity="0.6" />
                      <circle
                        r={isEvent ? 5.5 : 3.5}
                        fill={color}
                        className="scene-packet"
                        style={{ offsetPath: `path("${d}")`, animationDuration: "1.9s", animationDelay: `${(goesDown ? TOP - i : i) * 0.35 + k * 0.6}s` }}
                      />
                    </g>
                  );
                })}
              <Slab isConcrete={i === 0} isActive={isActive} color={isDead ? "var(--color-text-muted)" : ACCENT} />
              {/* In the finale the floors light up one after another, from the field upwards */}
              <g className={isActive && !isFinale ? "layer-floor layer-live" : "layer-floor"} style={{ opacity: strength, transition: "opacity .5s", transitionDelay: isFinale ? `${i * 0.35}s` : "0s" }}>
                <Highlight.Provider value={i === phase ? highlight : null}>
                  <Drawing lang={lang} isLive={isActive && !isFinale} isServiced={isReturn || isFinale} />
                </Highlight.Provider>
              </g>
            </g>
            <text x={labelX + 4} y={labelY - 14} fontSize="15" fontWeight="700" fill={isGone ? DANGER : isActive ? ACCENT : "var(--color-text-muted)"}>
              0{i + 1}
            </text>
          </g>
        );
      })}

      {!isMissing && phase <= TOP && (
        <g key={phase} transform={`translate(0 ${-heightOf(focus, focus)})`} className="pointer-events-none">
          {BADGES[phase].map(([x, y], k) => {
            const Icon = layerIcons[phase][k];
            const isLit = highlight === k;
            return (
              <g key={k} transform={`translate(${x} ${y})`} opacity={highlight === null || isLit ? 1 : 0.25}>
                <g className="scene-pop" style={{ animationDelay: `${0.9 + k * 0.12}s` }}>
                  <circle r="13" fill={isLit ? ACCENT : SURFACE} stroke={ACCENT} strokeWidth="1.5" />
                  <Icon x={-8} y={-8} width={16} height={16} color={isLit ? "var(--color-bg)" : ACCENT} />
                </g>
              </g>
            );
          })}
        </g>
      )}
      <EventTag lang={lang} phase={phase} focus={focus} isHidden={isMissing || isFinale || highlight !== null} isInstant={!!prefersReducedMotion} />
    </svg>
  );
}

// The example event itself: one tag that travels from floor to floor and changes when it arrives.
function EventTag({ lang, phase, focus, isHidden, isInstant }: { lang: Lang; phase: number; focus: number; isHidden: boolean; isInstant: boolean }) {
  const [arrived, setArrived] = useState(phase);
  useEffect(() => {
    const timer = setTimeout(() => setArrived(phase), TAG_TRAVEL);
    return () => clearTimeout(timer);
  }, [phase]);
  const shown = isInstant ? phase : arrived;
  const { tags } = sceneText[lang].layers;
  const text = tags[Math.min(shown, tags.length - 1)];
  const width = text.length * 8.6 + 26;
  const tag = TAGS[focus];
  const color = phase !== RETURN ? WARNING : shown === RETURN ? ACCENT : INFO;
  const transition = isInstant ? "none" : `transform ${TAG_TRAVEL}ms ease-in-out, opacity .3s`;

  return (
    <g className="pointer-events-none" style={{ transform: `translate(${tag.x}px, ${tag.y - heightOf(focus, focus)}px)`, opacity: isHidden ? 0 : 1, transition }}>
      {shown === phase && (
        <g key={phase} className="scene-pop">
          <path d={`M${tag.toX - tag.x} 0V${tag.toY - tag.y}`} stroke={color} strokeWidth="2" />
          <circle cx={tag.toX - tag.x} cy={tag.toY - tag.y} r="4" fill={color} />
        </g>
      )}
      <g key={text} className="scene-pop">
        <rect x={-width / 2} y="-15" width={width} height="30" rx="15" fill={SURFACE} stroke={color} strokeWidth="2" />
        <text y="5.5" textAnchor="middle" fontSize="16" fontWeight="600" fill={TEXT}>
          {text}
        </text>
      </g>
    </g>
  );
}
