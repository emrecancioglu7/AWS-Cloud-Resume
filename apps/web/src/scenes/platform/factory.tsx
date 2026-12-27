import { useState } from "react";
import { floorAt, iso, IsoPlane, isoPoints } from "../iso";
import { Press, Sprite, WeldingRobot } from "../Sprite";
import { usePhase } from "../usePhase";
import { platformText } from "./text";
import { ACCENT, Box, DANGER, DANGER_SOFT, INFO, LINE, MUTED, moveTo, Pill, Pop, Slider, SOFT, SURFACE, Svg, T, TEXT, useStep, useStory, useTicker, WARNING, type PlatformSceneProps } from "./parts";

/* Machine alarm: the visitor can move the limit and set the alarm off */
const temperature = (t: number) => 70 + 8 * Math.sin(t / 15) + 1.6 * Math.sin(t / 2.7);
const chartY = (degrees: number) => 220 - ((degrees - 55) / 35) * 190;
const SAMPLES = 60;

export function AlarmScene({ lang, playing, onInteract, onStep }: PlatformSceneProps) {
  const t = platformText[lang].alarm;
  const tick = useTicker(100, playing, 108); // starts with the alarm about to go off
  const [limit, setLimit] = useState(75);
  const values = Array.from({ length: SAMPLES }, (_, i) => temperature(tick - SAMPLES + 1 + i));
  const now = values[SAMPLES - 1];
  const isAlarm = now > limit;
  // The slow wave decides, so the small one never makes the text flicker
  const isRising = Math.cos(tick / 15) > 0;
  useStep(isAlarm ? 2 : now < limit - 6 ? 0 : isRising ? 1 : 2, onStep);
  const color = isAlarm ? DANGER : ACCENT;
  const x = (i: number) => 142 + i * 2.6;

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <Svg height={240}>
          <ellipse cx="72" cy="156" rx="68" ry="39" fill={isAlarm ? DANGER : MUTED} fillOpacity={isAlarm ? 0.3 : 0.1} className={isAlarm ? "scene-blink" : undefined} />
          <Sprite name="furnace" {...floorAt(68, 154)} unit={17} />
          {/* Warning light on the machine and the sensor's line to the chart */}
          <circle cx="58" cy="80" r="13" fill={DANGER} opacity={isAlarm ? 0.35 : 0} />
          <circle cx="58" cy="80" r="5.5" fill={isAlarm ? DANGER : MUTED} stroke={SURFACE} strokeWidth="1.5" className={isAlarm ? "scene-blink" : undefined} />
          <path d={`M112 128H124V${chartY(72)}H140`} fill="none" stroke={color} strokeWidth="2" strokeDasharray="3 5" className="graph-flow" />
          {[60, 70, 80].map((d) => <line key={d} x1="142" x2="300" y1={chartY(d)} y2={chartY(d)} stroke="var(--color-border)" />)}
          <T x="16" y="18" fill={MUTED}>{t.sensor}</T>
          <T x="300" y="20" textAnchor="end" fontSize="20" fontWeight="700" fill={color} className="tabular-nums">{lang === "tr" ? now.toFixed(1).replace(".", ",") : now.toFixed(1)} °C</T>
          <rect x="142" y={chartY(90)} width="158" height={chartY(limit) - chartY(90)} fill={DANGER_SOFT} />
          <line x1="142" x2="300" y1={chartY(limit)} y2={chartY(limit)} stroke={DANGER} strokeWidth="2" strokeDasharray="6 5" />
          <path d={values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${chartY(v).toFixed(1)}`).join("")} fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx={x(SAMPLES - 1)} cy={chartY(now)} r="5" fill={color} />
          {t.channels.map((name, i) => {
            const y = 60 + i * 60;
            return (
              <g key={name}>
                <path d={`M366 120C384 120,378 ${y},394 ${y}`} fill="none" stroke={isAlarm ? DANGER : LINE} strokeWidth="2" />
                <g style={{ opacity: isAlarm ? 1 : 0.4, transition: `opacity .3s ${isAlarm ? i * 0.2 : 0}s` }}>
                  <Pill x={394} y={y - 13} width={78} color={isAlarm ? DANGER : MUTED}>{name}</Pill>
                </g>
              </g>
            );
          })}
          <circle cx="342" cy="120" r="25" fill={isAlarm ? DANGER_SOFT : SURFACE} stroke={color} strokeWidth="2" />
          <g className={isAlarm ? "platform-ring" : undefined} style={{ transformOrigin: "342px 106px" }} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M331 126C335 122,333 108,342 108S349 122,353 126Z" />
            <path d="M339 131Q342 134 345 131" />
          </g>
        </Svg>
      </div>
      <Slider
        label={t.limit}
        unit="°C"
        min={60}
        max={85}
        value={limit}
        color={DANGER}
        onChange={(value) => {
          setLimit(value);
          onInteract?.();
        }}
      />
    </div>
  );
}

/* Predictive maintenance: vibration grows, the health score falls, a warning comes before the failure.
   The visitor can set the vibration and see the score, its history and the plan follow. */
const MAINTENANCE_PHASES = [2000, 2000, 2000, 4200];
const MAINTENANCE_STEPS = [0, 1, 1, 2] as const;
const VIBRATIONS = [1, 4, 7, 7];
const HEALTH_LIMIT = 60;
const healthAt = (vibration: number) => Math.round(100 - vibration * 6.4);
const wave = (amplitude: number) =>
  Array.from({ length: 81 }, (_, i) => `${i ? "L" : "M"}${16 + i * 3} ${(194 + Math.sin(i * 0.9) * amplitude * (0.55 + 0.45 * Math.sin(i * 0.23))).toFixed(1)}`).join("");
const RING = 2 * Math.PI * 38;
const DAYS = 12;
const dayAt = (i: number) => 304 + (i / DAYS) * 160;
const scoreY = (score: number) => 232 - score * 0.72;

export function MaintenanceScene({ lang, playing, onInteract, onStep }: PlatformSceneProps) {
  const t = platformText[lang].maintenance;
  const { phase } = usePhase(MAINTENANCE_PHASES, playing);
  const [chosen, setChosen] = useState<number | null>(null);
  const vibration = chosen ?? VIBRATIONS[phase];
  const health = healthAt(vibration);
  const isPlanned = health < HEALTH_LIMIT && (chosen !== null || phase === 3);
  const color = health < HEALTH_LIMIT ? DANGER : health < 80 ? WARNING : ACCENT;
  useStep(chosen === null ? MAINTENANCE_STEPS[phase] : isPlanned ? 2 : 1, onStep);
  const history = Array.from({ length: DAYS + 1 }, (_, i) => 98 - (98 - health) * (i / DAYS) ** 2);

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <Svg height={240}>
          {/* The sensor sits on the bearing, see BEARING in three/plant/props.ts */}
          <g className="platform-shake" style={{ "--shake": `${vibration * 0.3}px` } as React.CSSProperties}>
            <Sprite name="motor" {...floorAt(100, 82)} unit={21} />
          </g>
          <circle cx="117.3" cy="48.5" r="9" fill="none" stroke={color} strokeWidth="2.5" className="scene-blink" />
          <circle cx="117.3" cy="48.5" r="15" fill="none" stroke={color} strokeWidth="1.5" opacity={vibration > 3 ? 0.6 : 0} />
          <T x="16" y="148" fill={MUTED}>{t.vibration}</T>
          <path
            key={chosen === null ? Math.min(phase, 2) : "chosen"}
            d={wave(vibration * 3.6)}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinejoin="round"
            {...(chosen === null && { pathLength: 1, strokeDasharray: 1, className: "scene-draw", style: { animationDuration: "1.5s" } })}
          />

          <circle cx="262" cy="56" r="38" fill="none" stroke={LINE} strokeWidth="8" />
          <circle cx="262" cy="56" r="38" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - health / 100)} transform="rotate(-90 262 56)" style={{ transition: "stroke-dashoffset .8s, stroke .3s" }} />
          <T x="262" y="64" textAnchor="middle" fontSize="24" fontWeight="700" className="tabular-nums">{health}</T>
          <T x="262" y="118" textAnchor="middle" fill={MUTED}>{t.health}</T>

          <Box x="318" y="12" width="154" height="88" stroke={isPlanned ? DANGER : LINE} strokeDasharray={isPlanned ? undefined : "5 5"} />
          {isPlanned ? (
            <Pop>
              <T x="330" y="36" fontWeight="700" fill={DANGER}>{t.warning}</T>
              <T x="330" y="60" fontSize="13">{t.check}</T>
              <T x="330" y="84" fontSize="13" fontWeight="600" fill={ACCENT}>{t.plan}</T>
            </Pop>
          ) : (
            <T x="395" y="61" textAnchor="middle" fontSize="13" fill={MUTED}>{t.fine}</T>
          )}

          <T x="304" y="148" fontSize="13" fill={MUTED}>{t.history}</T>
          <line x1="304" x2="464" y1="232" y2="232" stroke={LINE} />
          <line x1="304" x2="464" y1={scoreY(HEALTH_LIMIT)} y2={scoreY(HEALTH_LIMIT)} stroke={DANGER} strokeDasharray="5 5" />
          <T x="304" y={scoreY(HEALTH_LIMIT) + 16} fontSize="12" fill={DANGER}>{t.limit} {HEALTH_LIMIT}</T>
          <path d={history.map((score, i) => `${i ? "L" : "M"}${dayAt(i).toFixed(1)} ${scoreY(score).toFixed(1)}`).join("")} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx={dayAt(DAYS)} cy={scoreY(health)} r="5" fill={color} />
        </Svg>
      </div>
      <Slider
        label={t.vibration}
        unit="mm/s"
        min={0}
        max={10}
        value={vibration}
        color={color}
        onChange={(value) => {
          setChosen(value);
          onInteract?.();
        }}
      />
    </div>
  );
}

// The hall seen from the isometric angle: three rows of four machines on their marked places
const PLACE = 48;
const HALL = { x: 141, y: 74 };
const placeOf = (i: number) => ({ x: (i % 4) * PLACE, y: Math.floor(i / 4) * PLACE });
function HallMachine({ i, isStill }: { i: number; isStill: boolean }) {
  const { x, y } = placeOf(i);
  const row = Math.floor(i / 4);
  if (row === 0) return <Sprite name="cnc" x={x + 22} y={y + 18} unit={5} />;
  if (row === 1) return <Press x={x + 24} y={y + 18} unit={5.7} isStill={isStill} />;
  return <WeldingRobot x={x + 14} y={y + 20} unit={6.6} isStill={isStill} />;
}

/* Live shift board: 0 running, 1 stopped, 2 planned break */
const SHIFT_PHASES = [1800, 1800, 1800, 1800, 3400];
const SHIFT_STEPS = [0, 1, 1, 1, 2] as const;
const SHIFT_STATES = ["000000000000", "000010000000", "000010020010", "000000020010", "000000000010"];
const OEE = [82, 78, 71, 75, 80];
const GAUGE = Math.PI * 58;

export function ShiftScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].shift;
  const { phase } = useStory(SHIFT_PHASES, SHIFT_STEPS, props);
  const colors = [ACCENT, DANGER, WARNING];
  const states = [...SHIFT_STATES[phase]].map(Number);

  return (
    <Svg>
      <g transform={`translate(${HALL.x} ${HALL.y})`}>
        <polygon points={isoPoints([[-6, 3 * PLACE + 6], [4 * PLACE + 6, 3 * PLACE + 6], [4 * PLACE + 6, 3 * PLACE + 6, -7], [-6, 3 * PLACE + 6, -7]])} fill={`color-mix(in srgb, ${MUTED} 34%, ${SURFACE})`} />
        <polygon points={isoPoints([[4 * PLACE + 6, -6], [4 * PLACE + 6, 3 * PLACE + 6], [4 * PLACE + 6, 3 * PLACE + 6, -7], [4 * PLACE + 6, -6, -7]])} fill={`color-mix(in srgb, ${MUTED} 22%, ${SURFACE})`} />
        <IsoPlane>
          <rect x="-6" y="-6" width={4 * PLACE + 12} height={3 * PLACE + 12} fill={`color-mix(in srgb, ${MUTED} 14%, ${SURFACE})`} />
          {states.map((state, i) => {
            const { x, y } = placeOf(i);
            return (
              <g key={i}>
                <rect x={x + 2} y={y + 2} width={PLACE - 4} height={PLACE - 4} rx="4" fill={colors[state]} fillOpacity={state ? 0.4 : 0.16} stroke={colors[state]} strokeWidth="1.8" style={{ transition: "fill .4s, stroke .4s, fill-opacity .4s" }} />
              </g>
            );
          })}
        </IsoPlane>
        {states.map((state, i) => <HallMachine key={i} i={i} isStill={state !== 0} />)}
        {states.map((_, i) => {
          const { x, y } = placeOf(i);
          const [px, py] = iso(x + 44, y + 25);
          return <T key={i} x={px} y={py + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" stroke={SURFACE} strokeWidth="3" paintOrder="stroke">M{i + 1}</T>;
        })}
        {states.map((state, i) => {
          const { x, y } = placeOf(i);
          const [px, py] = iso(x + 20, y + 20, [42, 44, 33][Math.floor(i / 4)]);
          return state > 0 && (
            <Pop key={`${i}${state}`}>
              <Pill x={px - 25} y={py - 13} width={50} color={colors[state]}>{state === 1 ? `${phase * 3} ${t.min}` : "II"}</Pill>
            </Pop>
          );
        })}
      </g>
      <path d="M335 140A58 58 0 0 1 451 140" fill="none" stroke={LINE} strokeWidth="13" strokeLinecap="round" />
      <path d="M335 140A58 58 0 0 1 451 140" fill="none" stroke={OEE[phase] < 75 ? WARNING : ACCENT} strokeWidth="13" strokeLinecap="round" strokeDasharray={GAUGE} strokeDashoffset={GAUGE * (1 - OEE[phase] / 100)} style={{ transition: "stroke-dashoffset 1s, stroke .3s" }} />
      <T x="393" y="136" textAnchor="middle" fontSize="28" fontWeight="700">{OEE[phase]}</T>
      <T x="393" y="164" textAnchor="middle" fill={MUTED}>OEE</T>
      {t.legend.map((name, i) => (
        <g key={name}>
          <circle cx="342" cy={196 + i * 24} r="5" fill={colors[i]} />
          <T x="356" y={201 + i * 24} fill={MUTED}>{name}</T>
        </g>
      ))}
    </Svg>
  );
}

/* Morning summary: the biggest drop moves to the top with its main reason */
const MORNING_PHASES = [2000, 1800, 1500, 4200];
const MORNING_STEPS = [0, 1, 1, 2] as const;
const CHANGES = [
  { name: "M4", value: 3, rank: 4 },
  { name: "M9", value: -4, rank: 1 },
  { name: "M2", value: 1, rank: 3 },
  { name: "M7", value: -12, rank: 0 },
  { name: "M5", value: -2, rank: 2 },
];

export function MorningScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].morning;
  const { phase, cycle } = useStory(MORNING_PHASES, MORNING_STEPS, props);
  const isDay = phase > 0;

  return (
    <Svg key={cycle}>
      <circle cx="36" cy="34" r="13" fill={isDay ? WARNING : INFO} />
      <circle cx="42" cy="29" r="12" fill="var(--color-surface-2)" style={{ opacity: isDay ? 0 : 1, transition: "opacity .5s" }} />
      <T x="62" y="41" fontSize="20" fontWeight="700" className="tabular-nums">{isDay ? "07:15" : "03:40"}</T>
      <T x="464" y="40" textAnchor="end" fill={MUTED}>{isDay ? t.title : t.night}</T>
      {CHANGES.map(({ name, value, rank }, i) => {
        const isWorst = phase >= 2 && rank === 0;
        const width = Math.abs(value) * 9;
        return (
          <g key={name} style={moveTo(0, 74 + (phase >= 2 ? rank : i) * 43)}>
            <rect x="16" y="0" width="264" height="36" rx="8" fill={isWorst ? DANGER_SOFT : SURFACE} stroke={isWorst ? DANGER : "var(--color-border)"} />
            <T x="28" y="23" fontWeight="600">{name}</T>
            <line x1="188" x2="188" y1="6" y2="30" stroke={LINE} />
            {phase === 0 ? (
              <g className="scene-blink" style={{ animationDelay: `${i * 0.15}s` }}><rect x="150" y="15" width="76" height="6" rx="3" fill={LINE} /></g>
            ) : (
              <g className="scene-pop">
                <rect x={value < 0 ? 188 - width : 188} y="11" width={width} height="14" rx="4" fill={value < 0 ? DANGER : ACCENT} />
                <T x="270" y="23" textAnchor="end" fontSize="13" fill={value < 0 ? DANGER : ACCENT}>{value > 0 ? `+${value}` : `−${-value}`}</T>
              </g>
            )}
          </g>
        );
      })}
      {phase === 3 && (
        <Pop>
          <path d="M280 92H312" stroke={DANGER} strokeWidth="2" strokeDasharray="4 4" />
          <Box x="312" y="74" width="152" height="112" stroke={DANGER} />
          <T x="326" y="102" fontSize="13" fill={MUTED}>{t.focus}</T>
          <T x="326" y="132" fontSize="15" fontWeight="700">{t.reason}</T>
          <T x="326" y="160" fill={DANGER}>{t.detail}</T>
          <ellipse cx="386" cy="262" rx="48" ry="26" fill={DANGER} opacity="0.2" />
          <Press {...floorAt(386, 262)} unit={10.5} isStill />
        </Pop>
      )}
    </Svg>
  );
}

const PARCEL_UNIT = 4.6;

/* Capacity: the line is a pipe, only as fast as its narrowest part */
const CAPACITY_PHASES = [1800, 2600, 1300, 4200];
const CAPACITY_STEPS = [0, 1, 1, 2] as const;
const QUEUE = Array.from({ length: 12 }, (_, i) => ({ x: 218 - Math.floor(i / 4) * 18, y: 136 + (i % 4) * 17 }));

export function CapacityScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].capacity;
  const { phase, cycle } = useStory(CAPACITY_PHASES, CAPACITY_STEPS, props);
  const isOpen = phase >= 2;
  const color = isOpen ? ACCENT : DANGER;
  const heights = [84, 78, isOpen ? 80 : 24, 76];

  return (
    <Svg key={cycle}>
      <ellipse cx="296" cy="82" rx="48" ry="24" fill={color} className={isOpen || phase === 0 ? undefined : "scene-blink"} opacity={phase === 0 ? 0 : 0.28} />
      <Press {...floorAt(68, 84)} unit={10.5} />
      <WeldingRobot {...floorAt(174, 82)} unit={12} />
      <Sprite name="silos" {...floorAt(290, 88)} unit={10.5} />
      <Sprite name="panel" {...floorAt(404, 90)} unit={14} />
      {heights.map((height, i) => (
        <g key={i}>
          <rect x={16 + i * 112} y={162 - height / 2} width="112" height={height} fill={i === 2 && !isOpen ? DANGER_SOFT : SOFT} stroke={i === 2 ? color : LINE} strokeWidth="2" style={{ transition: "y .9s, height .9s, fill .4s, stroke .4s" }} />
          <T x={72 + i * 112} y="224" textAnchor="middle" fontWeight="600" fill={i === 2 ? color : TEXT}>{t.steps[i]}</T>
        </g>
      ))}
      {(isOpen ? [0, 1, 2, 3, 4, 5] : [0, 1]).map((i) => {
        const y = isOpen ? 142 + (i % 3) * 22 : 164;
        return (
          <g key={`${isOpen}${i}`} className="scene-packet" style={{ offsetPath: `path("M${isOpen ? 20 : 240} ${y}H460")`, animationDuration: isOpen ? "2.2s" : "3.2s", animationDelay: `${isOpen ? i * 0.36 : i * 1.6}s` }}><Sprite name="parcel" x={0} y={2} unit={PARCEL_UNIT * 1.4} /></g>
        );
      })}
      {QUEUE.map(({ x, y }, i) => (
        <g key={i} style={{ ...moveTo(isOpen ? 190 : 0, 0, 0.9, i * 0.03), opacity: isOpen ? 0 : 1 }}>
          {phase > 0 && <Pop delay={i * 0.17}><Sprite name="parcel" {...floorAt(x, y + 2)} unit={PARCEL_UNIT} /></Pop>}
        </g>
      ))}
      {phase === 1 && <Pop delay={0.8}><Pill x={240} y={180} width={112} color={DANGER}>{t.bottleneck}</Pill></Pop>}
      <T x="16" y="268" fill={MUTED}>{t.output}</T>
      <rect x="150" y="256" width="250" height="14" rx="7" fill={LINE} />
      <rect x="150" y="256" width={isOpen ? 232 : 104} height="14" rx="7" fill={color} style={{ transition: "width 1.2s, fill .4s" }} />
      <T x="464" y="269" textAnchor="end" fontSize="17" fontWeight="700" fill={color}>{isOpen ? 930 : 420}</T>
    </Svg>
  );
}
