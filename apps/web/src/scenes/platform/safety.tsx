import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { floorAt, iso, IsoPlane, isoPath, isoPoints } from "../iso";
import { Press, Sprite, WeldingRobot } from "../Sprite";
import { usePhase } from "../usePhase";
import { platformText } from "./text";
import { ACCENT, Box, DANGER, INFO, LINE, MUTED, moveTo, Pill, Pop, SURFACE, Svg, T, TEXT, useStep, useStory, useTicker, WARNING, type PlatformSceneProps } from "./parts";

/* Vision safety, the picture of a camera: a person steps into the robot's area and the robot stops */
const VISION_PHASES = [1400, 2200, 800, 3800]; // person leaving, area clear, person walking in, robot stopped

// The visitor can also drag the person, or use the keyboard; the robot follows the same rule.
// All places are points of the floor as the camera sees them, so its circles are ellipses.
const ROBOT = { x: 160, y: 176 };
const ZONE = { x: 182, y: 186, reach: 122 };
const INSIDE = { x: 236, y: 236 };
const OUTSIDE = { x: 398, y: 268 };
const PERSON_UNIT = 19;
const isInZone = ({ x, y }: { x: number; y: number }) => Math.hypot(x - ZONE.x, (y - ZONE.y) * 1.732) < ZONE.reach + 10;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function VisionScene({ lang, playing, onInteract, onStep }: PlatformSceneProps) {
  const t = platformText[lang].vision;
  const { phase, cycle } = usePhase(VISION_PHASES, playing);
  const [person, setPerson] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isLeaving = phase === 0 && cycle > 0;
  const at = person ?? (phase >= 2 ? INSIDE : OUTSIDE);
  // The robot only starts again once the person has left the area
  const isStopped = person ? isInZone(person) : phase === 3 || isLeaving;
  const color = isStopped ? DANGER : ACCENT;
  useStep(person ? (isStopped ? 1 : 2) : phase === 3 ? 1 : isLeaving ? 2 : 0, onStep);

  function place(x: number, y: number) {
    setPerson({ x: clamp(x, 40, 440), y: clamp(y, 108, 280) });
    onInteract?.();
  }

  function handleDrag(e: PointerEvent<SVGGElement>) {
    const matrix = e.currentTarget.ownerSVGElement!.getScreenCTM()!.inverse();
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix);
    place(x, y + 32); // held by the middle, placed by the feet
  }

  function handleKeyDown(e: KeyboardEvent) {
    const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (step) place(at.x + step[0], at.y + step[1]);
    else if (e.key === "Enter" || e.key === " ") {
      const target = isInZone(at) ? OUTSIDE : INSIDE;
      place(target.x, target.y);
    } else return;
    e.preventDefault();
  }

  // Drawn behind and in front of the robot, only one of them is seen: the control itself must stay one element
  const isInFront = at.y > ROBOT.y;
  const figure = (isShown: boolean) => (
    <g pointerEvents="none" style={{ ...moveTo(at.x, at.y, isDragging ? 0 : person ? 0.4 : 1.3), visibility: isShown ? "visible" : "hidden" }}>
      <Sprite name={person || phase !== 2 ? "operator" : "visitor"} x={0} y={0} unit={PERSON_UNIT} />
    </g>
  );

  return (
    <Svg>
      <clipPath id="vision-frame"><rect x="8" y="8" width="464" height="284" rx="10" /></clipPath>
      <g clipPath="url(#vision-frame)">
        <rect x="8" y="8" width="464" height="284" fill={`color-mix(in srgb, ${MUTED} 14%, ${SURFACE})`} />
        <IsoPlane>
          <path d={Array.from({ length: 18 }, (_, i) => `M${i * 44 - 200} -300V500M-300 ${i * 44 - 300}H600`).join("")} stroke={MUTED} opacity="0.18" />
        </IsoPlane>
        <ellipse cx={ZONE.x} cy={ZONE.y} rx={ZONE.reach} ry={ZONE.reach / 1.732} fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2.5" strokeDasharray="9 7" />
        <Sprite name="conveyor" {...floorAt(112, 112)} unit={14} />
        <g className={isStopped ? "platform-paused" : undefined}>
          {[0, 1, 2].map((i) => (
            <g key={i} className="scene-packet" style={{ offsetPath: 'path("M178 60L44 137")', animationDuration: "6s", animationDelay: `${i * -2}s` }}>
              <Sprite name="parcel" x={0} y={0} unit={9} />
            </g>
          ))}
        </g>
        {figure(!isInFront)}
        <g className={isStopped ? "platform-paused" : undefined}>
          <WeldingRobot {...floorAt(ROBOT.x, ROBOT.y)} unit={19} sparkClass={isStopped ? "opacity-0" : undefined} />
        </g>
        {figure(isInFront)}
      </g>
      {/* The camera's own picture frame */}
      <path d="M20 44V20H44M436 280H460V256M20 256V280H44" fill="none" stroke={TEXT} strokeWidth="2.5" opacity="0.7" />
      <circle cx="36" cy="37" r="5" fill={DANGER} className="scene-blink" />
      <T x="48" y="42" fontSize="13" fontWeight="600">{t.camera}</T>
      <g
        data-control
        role="button"
        tabIndex={0}
        aria-label={`${t.person} 0.97: ${t.move}`}
        aria-pressed={isInZone(at)}
        onKeyDown={handleKeyDown}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setIsDragging(true);
          handleDrag(e);
        }}
        onPointerMove={(e) => isDragging && handleDrag(e)}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
        className={`touch-none select-none [&:focus:not(:focus-visible)]:outline-none focus-visible:outline-2 focus-visible:outline-(--color-accent) ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        style={moveTo(at.x, at.y, isDragging ? 0 : person ? 0.4 : 1.3)}
      >
        <rect x="-44" y="-100" width="88" height="108" fill="transparent" />
        <rect x="-22" y="-75" width="44" height="82" rx="4" fill="none" stroke={color} strokeWidth="2" />
        <rect x="-44" y="-97" width="88" height="20" rx="4" fill={color} />
        <T y="-82" textAnchor="middle" fontSize="13" fontWeight="600" fill={SURFACE}>{t.person} 0.97</T>
      </g>
      {[isStopped ? t.detected : t.clear, isStopped ? t.stopped : t.running].map((status, i) => (
        <g key={i}>
          <Box x="318" y={24 + i * 50} width="142" height="40" stroke={color} />
          <circle cx="334" cy={44 + i * 50} r="5" fill={color} />
          <T x="347" y={49 + i * 50} fontSize="13" fontWeight="600" fill={color}>{status}</T>
        </g>
      ))}
    </Svg>
  );
}

/* Dust map: a cloud grows around the mill, extraction clears it */
const PARTICLE_PHASES = [1700, 2000, 1900, 4000];
const PARTICLE_STEPS = [0, 1, 2, 2] as const;
// The workshop from the isometric angle; x, y on its floor, 270 by 230
const HALL = { x: 214, y: 46, w: 270, d: 230 };
const DOOR = { x: 142, y: 120 }; // where the inner walls cross
const ROOMS = [
  { x: 8, y: 112 },
  { x: 206, y: 112 },
  { x: 8, y: 222 },
  { x: 150, y: 222 },
];
const SENSORS = [
  { x: 126, y: 98, values: [18, 46, 82, 21] },
  { x: 252, y: 60, values: [14, 27, 51, 17] },
  { x: 118, y: 190, values: [11, 19, 38, 13] },
  { x: 166, y: 216, values: [8, 9, 14, 8] },
];
const STOCK = [[186, 158], [218, 158], [186, 184], [218, 184]];
const MILL = { x: 56, y: 62 };
const FAN = { x: 116, y: 24 };
const dustColor = (value: number) => (value > 60 ? DANGER : value > 35 ? WARNING : ACCENT);

export function ParticleScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].particles;
  const { phase, cycle } = useStory(PARTICLE_PHASES, PARTICLE_STEPS, props);

  return (
    <Svg key={cycle}>
      <defs>
        <radialGradient id="dust">
          <stop offset="0" stopColor={DANGER} stopOpacity="0.75" />
          <stop offset="0.45" stopColor={WARNING} stopOpacity="0.4" />
          <stop offset="1" stopColor={WARNING} stopOpacity="0" />
        </radialGradient>
        <clipPath id="dust-plan"><rect width={HALL.w} height={HALL.d} /></clipPath>
      </defs>
      <g transform={`translate(${HALL.x} ${HALL.y})`}>
        <polygon points={isoPoints([[0, HALL.d], [HALL.w, HALL.d], [HALL.w, HALL.d, -7], [0, HALL.d, -7]])} fill={`color-mix(in srgb, ${MUTED} 34%, ${SURFACE})`} />
        <polygon points={isoPoints([[HALL.w, 0], [HALL.w, HALL.d], [HALL.w, HALL.d, -7], [HALL.w, 0, -7]])} fill={`color-mix(in srgb, ${MUTED} 22%, ${SURFACE})`} />
        <IsoPlane>
          <rect width={HALL.w} height={HALL.d} fill={`color-mix(in srgb, ${MUTED} 14%, ${SURFACE})`} stroke={LINE} />
          <g clipPath="url(#dust-plan)">
            {[[MILL.x, MILL.y, 190], [176, 84, 120]].map(([x, y, r]) => (
              <circle key={x} cx={x} cy={y} r={r} fill="url(#dust)" style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${[0.18, 0.62, 1, 0.12][phase]})`, transition: "transform 1.7s ease-in-out" }} />
            ))}
          </g>
          {ROOMS.map((room, i) => <T key={i} x={room.x} y={room.y} fontSize="13" fontWeight="700">{t.rooms[i]}</T>)}
        </IsoPlane>
        <Sprite name="extractor" {...FAN} unit={10.5} />
        <Sprite name="mill" {...MILL} unit={11.5} />
        <Press x={204} y={46} unit={11.5} />
        {/* Glass walls with a passage in the middle of each */}
        {[[DOOR.x, 0, DOOR.x, 36], [DOOR.x, 78, DOOR.x, DOOR.y], [0, DOOR.y, 44, DOOR.y], [92, DOOR.y, 190, DOOR.y], [236, DOOR.y, HALL.w, DOOR.y], [DOOR.x, DOOR.y, DOOR.x, 152], [DOOR.x, 194, DOOR.x, HALL.d]].map(([x1, y1, x2, y2]) => (
          <polygon key={`${x1}-${y1}`} points={isoPoints([[x1, y1], [x2, y2], [x2, y2, 20], [x1, y1, 20]])} fill={INFO} fillOpacity="0.16" stroke={INFO} strokeOpacity="0.55" />
        ))}
        <WeldingRobot x={42} y={166} unit={11.5} />
        {STOCK.map(([x, y]) => <Sprite key={`${x}-${y}`} name="parcel" x={x} y={y} unit={9.5} />)}
        <Sprite name="engineer" x={100} y={214} unit={10.5} />
        {/* Dust in the air above the mill */}
        <circle cx={iso(MILL.x, MILL.y, 34)[0]} cy={iso(MILL.x, MILL.y, 34)[1]} r="62" fill="url(#dust)" style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${[0.2, 0.7, 1.1, 0][phase]})`, transition: "transform 1.7s ease-in-out" }} />
        <g transform={`translate(${iso(FAN.x, FAN.y, 36.5).join(" ")}) scale(1 0.577)`}>
          <g className={phase === 3 ? "story-spin" : undefined} style={{ animationDuration: "0.8s" }}>
            {[0, 120, 240].map((a) => <path key={a} d="M0 0Q-5 -3 0 -6Q5 -3 0 0Z" fill={phase === 3 ? ACCENT : TEXT} transform={`rotate(${a})`} />)}
            <circle r="7" fill="none" />
          </g>
        </g>
        {phase === 3 && [0, 1, 2, 3].map((i) => (
          <circle key={i} r="3.5" fill={WARNING} className="scene-packet" style={{ offsetPath: `path("${isoPath([[MILL.x, MILL.y + i * 8, 26], [MILL.x + 20, MILL.y - 10, 62], [FAN.x, FAN.y, 38]])}")`, animationDuration: "1.3s", animationDelay: `${i * 0.3}s` }} />
        ))}
        {SENSORS.map(({ x, y, values }) => {
          const [px, py] = iso(x, y);
          return (
            <g key={x}>
              <path d={`M${px} ${py}v-30`} stroke={TEXT} strokeWidth="1.5" />
              <circle cx={px} cy={py - 44} r="16" fill={SURFACE} stroke={dustColor(values[phase])} strokeWidth="3" />
              <T x={px} y={py - 39} textAnchor="middle" fontWeight="700" className="tabular-nums">{values[phase]}</T>
            </g>
          );
        })}
      </g>
      {phase === 2 && <Pop><Pill x={330} y={28} width={122} color={DANGER}>{t.alarm}</Pill></Pop>}
      {phase === 3 && <Pop><Pill x={330} y={28} width={122}>{t.fan}</Pill></Pop>}
    </Svg>
  );
}

/* Energy and waste water: meters keep running, one daily sample crosses the limit */
const ENERGY_PHASES = [1700, 1700, 4600];
const ENERGY_STEPS = [0, 1, 2] as const;
const DAILY = [30, 36, 28, 42, 38, 47, 40, 52, 49, 78, 45, 37, 33, 29];
const METER_START = [48210, 1874, 926];
// The meters come from one row, so each has its own way to the corner of its card
const METERS = [{ name: "meter-electricity", dx: 151, dy: 115 }, { name: "meter-water", dx: 116, dy: 90 }, { name: "meter-gas", dx: 86, dy: 73 }] as const;
const METER_COLORS = [WARNING, INFO, ACCENT];
const dayX = (i: number) => 34 + i * 31.5;
const dayY = (value: number) => 270 - value * 1.1;

export function EnergyScene(props: PlatformSceneProps) {
  const { lang, playing } = props;
  const t = platformText[lang].energy;
  const { phase, cycle } = useStory(ENERGY_PHASES, ENERGY_STEPS, props);
  const tick = useTicker(400, playing);
  const number = new Intl.NumberFormat(lang === "tr" ? "tr-TR" : "en-US");

  return (
    <Svg>
      {t.meters.map((name, i) => {
        const x = 16 + i * 152;
        return (
          <g key={name}>
            <Box x={x} y="14" width="144" height="92" rx="10" />
            <T x={x + 14} y="38" fill={MUTED}>{name}</T>
            <T x={x + 14} y="68" fontSize="21" fontWeight="700" className="tabular-nums">{number.format(METER_START[i] + Math.floor(tick / (i * 2 + 1)))}</T>
            <T x={x + 14} y="91" fontSize="13" fill={MUTED}>{t.units[i]}</T>
            <Sprite name={METERS[i].name} {...floorAt(x + METERS[i].dx, METERS[i].dy)} unit={21} />
            <circle cx={x + 91} cy="24" r="4" fill={METER_COLORS[i]} className="scene-blink" style={{ animationDelay: `${i * 0.4}s` }} />
          </g>
        );
      })}
      <T x="16" y="140" fill={MUTED}>{t.water}</T>
      <line x1="16" x2="464" y1={dayY(64)} y2={dayY(64)} stroke={DANGER} strokeWidth="1.5" strokeDasharray="6 5" />
      <T x="16" y={dayY(64) - 7} fontSize="13" fill={DANGER}>{t.limit}</T>
      <line x1="16" x2="464" y1="280" y2="280" stroke={LINE} />
      <g key={cycle}>
        <path d={DAILY.map((v, i) => `${i ? "L" : "M"}${dayX(i)} ${dayY(v)}`).join("")} fill="none" stroke={ACCENT} strokeWidth="2" pathLength={1} strokeDasharray={1} className="scene-draw" style={{ animationDuration: "3s", animationTimingFunction: "linear" }} />
        {DAILY.map((v, i) => <circle key={i} cx={dayX(i)} cy={dayY(v)} r="5" fill={v > 64 ? DANGER : ACCENT} className="scene-pop" style={{ animationDelay: `${i * 0.22}s` }} />)}
        {phase === 2 && <Pop><Pill x={dayX(9) - 158} y={dayY(78) - 20} width={138} color={DANGER}>{t.over}</Pill></Pop>}
      </g>
    </Svg>
  );
}
