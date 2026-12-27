import { useEffect, useState, type ComponentType } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, Cloud, Code, FlaskConical, Package } from "lucide-react";
import { floorAt, Tiles } from "./iso";
import { Press, Sprite, WeldingRobot, type SpriteName } from "./Sprite";
import { sceneText, type Lang, type ServiceSceneName } from "./text";
import { usePhase } from "./usePhase";

/** `isBefore`: the need, before the service has solved it. The scene's own story starts after that. */
type SceneProps = { lang: Lang; playing: boolean; isBefore: boolean };

const ACCENT = "var(--color-accent)";
const DANGER = "var(--color-danger)";
const MUTED = "var(--color-text-muted)";
const TEXT = "var(--color-text)";
const svgProps = { viewBox: "0 0 320 150", className: "h-full w-full" };

/* 1. Machines -> separate files and systems; then: machines -> OPC UA gateway -> Unified Namespace */
// Same order as `machines` in the scene texts
const MACHINES: { name: SpriteName; x: number; y: number; unit: number }[] = [
  { name: "furnace", x: 36, y: 45, unit: 7.6 },
  { name: "robot-base", x: 108, y: 44, unit: 9.5 },
  { name: "press-back", x: 36, y: 125, unit: 7 },
  { name: "meters", x: 104, y: 122, unit: 8 },
];
const machinePath = ({ x, y }: { x: number; y: number }) => `M${x} ${y}C${x + 40} ${y},140 80,180 80H232`;

// Before: where each machine's data ends up, and the copies between those places
const ISLANDS = [{ x: 262, y: 26 }, { x: 208, y: 78 }, { x: 266, y: 126 }];
const LOOSE = ["M50 40C120 10,180 20,232 26", "M122 40C160 50,160 70,180 76", "M50 122C120 140,190 136,236 128", "M118 118C160 116,150 84,180 80", "M118 114C180 60,190 40,232 32"];
const fade = (isShown: boolean) => ({ opacity: isShown ? 1 : 0, transition: "opacity .6s" });

function DataFlowScene({ lang, playing, isBefore }: SceneProps) {
  const t = sceneText[lang];
  const prefersReducedMotion = useReducedMotion();
  const [count, setCount] = useState(18420);

  useEffect(() => {
    if (!playing || isBefore || prefersReducedMotion) return;
    const id = setInterval(() => setCount((c) => c + 1), 600);
    return () => clearInterval(id);
  }, [playing, isBefore, prefersReducedMotion]);

  return (
    <svg {...svgProps}>
      <Tiles />
      <g style={fade(isBefore)}>
        <path d="M250 42L218 64M222 92L252 114M266 42V110" fill="none" stroke={DANGER} strokeWidth="1.5" strokeDasharray="3 5" className="scene-blink" style={{ animationDuration: "2s" }} />
        {LOOSE.map((d, i) => (
          <g key={d}>
            <path d={d} fill="none" stroke={DANGER} strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle r="3.5" className="scene-packet" fill={DANGER} style={{ offsetPath: `path("${d}")`, animationDuration: "3.2s", animationDelay: `${i * 0.35}s` }} />
          </g>
        ))}
        {ISLANDS.map(({ x, y }, i) => (
          <g key={x}>
            <rect x={x - 29} y={y - 15} width="58" height="30" rx="8" fill="var(--color-surface)" stroke={DANGER} strokeWidth="1.5" />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT}>{t.files[i]}</text>
          </g>
        ))}
      </g>
      <g style={fade(!isBefore)}>
        {MACHINES.map((machine, i) => (
          <g key={machine.name}>
            <path d={machinePath(machine)} fill="none" stroke={ACCENT} strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle r="3.5" className="scene-packet" fill={ACCENT} style={{ offsetPath: `path("${machinePath(machine)}")`, animationDuration: "2.4s", animationDelay: `${i * 0.6}s` }} />
          </g>
        ))}
      </g>
      {MACHINES.map(({ name, x, y, unit }, i) => {
        const place = { ...floorAt(x, y), unit };
        return (
          <g key={name}>
            {name === "robot-base" ? <WeldingRobot {...place} /> : name === "press-back" ? <Press {...place} /> : <Sprite name={name} {...place} />}
            <text x={x} y={y + 22} textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT}>{t.machines[i]}</text>
          </g>
        );
      })}
      <g style={fade(!isBefore)}>
        <Sprite name="edge" {...floorAt(182, 92)} unit={11.5} />
        <text x="182" y="121" textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT}>OPC UA</text>
        <rect x="232" y="35" width="80" height="80" rx="12" fill="var(--color-surface)" stroke={ACCENT} strokeWidth="1.5" />
        <text x="272" y="58" textAnchor="middle" fontSize="14" fontWeight="700" fill={ACCENT}>UNS</text>
        <text x="272" y="84" textAnchor="middle" fontSize="16" fontWeight="700" fill={TEXT} className="tabular-nums">
          {count.toLocaleString(lang === "tr" ? "tr-TR" : "en-US")}
        </text>
        <text x="272" y="103" textAnchor="middle" fontSize="13" fill={MUTED}>{t.records}</text>
      </g>
    </svg>
  );
}

/* 2. A person searches the reports; then: question -> thinking -> answer with a chart */
const AGENT_PHASES = [2200, 1200, 4200];
const ANSWER_BARS = [["A", 48], ["B", 31], ["C", 17]] as const;

function AgentScene({ lang, playing, isBefore }: SceneProps) {
  const t = sceneText[lang];
  const { phase, cycle } = usePhase(AGENT_PHASES, playing && !isBefore);

  if (isBefore)
    return (
      <svg {...svgProps}>
        <Tiles />
        <Sprite name="workstation" {...floorAt(66, 104)} unit={17} />
        <Sprite name="engineer" {...floorAt(30, 124)} unit={15} />
        {t.reports.map((name, i) => (
          <g key={name}>
            <rect x={136 + i * 14} y={16 + i * 42} width="144" height="34" rx="6" fill="var(--color-surface)" stroke="var(--color-scene-line)" strokeWidth="1.5" />
            <path d={`M${146 + i * 14} ${27 + i * 42}h14M${146 + i * 14} ${33 + i * 42}h14M${146 + i * 14} ${39 + i * 42}h9`} stroke={MUTED} strokeWidth="2" />
            <text x={168 + i * 14} y={37.5 + i * 42} fontSize="13" fontWeight="600" fill={TEXT}>{name}</text>
          </g>
        ))}
        {/* The search goes through one report after the other */}
        <g className="service-search">
          <rect x="134" y="14" width="148" height="38" rx="8" fill="none" stroke={DANGER} strokeWidth="2" />
          <circle cx="282" cy="16" r="10" fill={DANGER} />
          <path d="M279 13.5q0 -3 3 -3t3 3q0 2 -3 3.500v1.500M282 21.500v.5" fill="none" stroke="var(--color-bg)" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    );

  return (
    <div className="flex h-full items-end">
      {/* The assistant itself, on a lit place of the floor */}
      <svg viewBox="0 0 80 110" aria-hidden="true" className="h-28 shrink-0">
        <ellipse cx="36" cy="88" rx="32" ry="16" fill={ACCENT} fillOpacity="0.14" stroke={ACCENT} strokeWidth="1.5" strokeDasharray="5 5" />
        <Sprite name="agent" {...floorAt(36, 88)} unit={19} />
      </svg>
      <div key={cycle} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2 p-3 pl-1 text-xs text-(--color-text)">
        {phase > 0 && <p className="scene-pop self-end rounded-xl rounded-br-sm bg-(--color-accent) px-3 py-1.5 font-medium text-(--color-bg)">{t.question}</p>}
        {phase === 0 && (
          <p className="rounded-lg border border-(--color-border) bg-(--color-surface) px-3 py-2">
            <span className="scene-type inline-block whitespace-nowrap">{t.question}</span>
          </p>
        )}
        {phase === 1 && (
          <p className="flex gap-1 self-start rounded-xl rounded-bl-sm bg-(--color-surface) px-3 py-2.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="scene-blink h-1.5 w-1.5 rounded-full bg-(--color-accent)" style={{ animationDelay: `${i * 0.18}s` }} />
            ))}
          </p>
        )}
        {phase === 2 && (
          <div className="scene-pop rounded-xl rounded-bl-sm bg-(--color-surface) px-3 py-2">
            <p className="mb-1.5">{t.answer}</p>
            {ANSWER_BARS.map(([name, value], i) => (
              <div key={name} className="flex items-center gap-2 text-xs leading-4 text-(--color-text-muted)">
                <span className="w-10">{t.line} {name}</span>
                <span className="h-1.5 flex-1">
                  <span
                    className={`scene-grow block h-full rounded-full ${i === 0 ? "bg-(--color-accent)" : "bg-(--color-scene-line)"}`}
                    style={{ width: `${(value / ANSWER_BARS[0][1]) * 100}%`, animationDelay: `${0.2 + i * 0.12}s` }}
                  />
                </span>
                <span className="w-4 text-right tabular-nums">{value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* 3. Nobody watches the area; then: a person enters the robot's work area -> robot stops */
const VISION_PHASES = [1300, 1800, 1300, 2600]; // walking out, robot working, walking in, robot stopped

function VisionScene({ lang, playing, isBefore }: SceneProps) {
  const t = sceneText[lang];
  const { phase } = usePhase(VISION_PHASES, playing && !isBefore);
  const isInside = !isBefore && phase >= 2;
  const isStopped = !isBefore && phase === 3;
  const color = isStopped ? DANGER : isBefore ? MUTED : ACCENT;

  return (
    <svg {...svgProps}>
      <Tiles />
      <ellipse cx="112" cy="106" rx="100" ry="42" fill={color} fillOpacity={isBefore ? 0.05 : 0.14} stroke={color} strokeWidth="1.5" strokeDasharray="6 5" />
      <g className={isStopped ? "platform-paused" : undefined}>
        <WeldingRobot {...floorAt(92, 94)} unit={18} sparkClass={isStopped ? "opacity-0" : undefined} />
      </g>
      <g style={{ transform: `translate(${isInside ? 0 : 104}px, ${isInside ? 0 : 8}px)`, transition: "transform 1.2s ease-in-out" }}>
        <Sprite name={phase === 2 ? "visitor" : "operator"} {...floorAt(166, 128)} unit={15} />
        {!isBefore && (
          <g className="scene-pop">
            <rect x="149" y="70" width="34" height="62" rx="3" fill="none" stroke={color} strokeWidth="1.5" />
            <rect x="122" y="50" width="88" height="19" rx="3" fill={color} />
            <text x="166" y="64" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-bg)">{t.person} 0.97</text>
          </g>
        )}
      </g>

      <g>
        <rect x="204" y="8" width="110" height="26" rx="13" fill={isStopped ? "var(--color-danger-soft)" : isBefore ? "var(--color-surface)" : "var(--color-accent-soft)"} />
        <circle cx="217" cy="21" r="3.5" fill={isBefore ? DANGER : color} className={isBefore ? "scene-blink" : undefined} />
        <text x="267" y="25.5" textAnchor="middle" fontSize="13" fontWeight="700" fill={isBefore ? DANGER : color}>{isBefore ? t.unmonitored : isStopped ? t.stopped : t.running}</text>
      </g>
    </svg>
  );
}

/* 4. Only the monthly bill tells; then: consumption drifts above its forecast -> alert */
const ENERGY_PHASES = [2600, 3800];
const FORECAST = "M10 104C40 72,66 72,94 90S148 116,176 92S236 66,310 86";
const ACTUAL = "M10 108C40 76,66 68,94 92S148 112,176 90S214 40,240 40";

function EnergyScene({ lang, playing, isBefore }: SceneProps) {
  const t = sceneText[lang];
  const { phase, cycle } = usePhase(ENERGY_PHASES, playing && !isBefore);

  if (isBefore)
    return (
      <svg {...svgProps}>
        <Sprite name="meter-electricity" {...floorAt(68, 128)} unit={27} />
        {/* A month goes by, day after day, before the bill comes */}
        {Array.from({ length: 28 }, (_, i) => (
          <rect key={i} x={136 + (i % 7) * 13} y={42 + Math.floor(i / 7) * 13} width="10" height="10" rx="2" fill={MUTED} fillOpacity="0.55" className="scene-pop" style={{ animationDelay: `${0.2 + i * 0.05}s` }} />
        ))}
        <g className="scene-pop" style={{ animationDelay: "1.7s" }}>
          <path d="M240 26H306V120L297 114L289 120L281 114L273 120L265 114L257 120L249 114L240 120Z" fill="var(--color-surface)" stroke={DANGER} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M250 42H280M250 52H296M250 62H290" stroke={MUTED} strokeWidth="2.5" />
          <path d="M260 100V84M273 100V88M286 100V74" stroke={DANGER} strokeWidth="7" />
        </g>
        <text x="273" y="140" textAnchor="middle" fontSize="13" fontWeight="600" fill={DANGER} className="scene-pop" style={{ animationDelay: "1.7s" }}>{t.bill}</text>
      </svg>
    );

  return (
    <svg {...svgProps}>
      <Sprite name="meter-electricity" {...floorAt(68, 128)} unit={27} />
      {[50, 85, 120].map((y) => <line key={y} x1="70" x2="310" y1={y} y2={y} stroke="var(--color-border)" />)}
      <g transform="translate(62 0) scale(0.8 1)">
        <path d={FORECAST} fill="none" stroke={MUTED} strokeWidth="1.5" strokeDasharray="5 5" />
      </g>
      <g key={cycle}>
        <g transform="translate(62 0) scale(0.8 1)">
          <path d={ACTUAL} fill="none" stroke={ACCENT} strokeWidth="2.5" pathLength={1} strokeDasharray={1} className="scene-draw" />
        </g>
        {phase === 1 && (
          <g className="scene-pop">
            <circle cx="254" cy="40" r="10" fill="var(--color-danger-soft)" />
            <circle cx="254" cy="40" r="4.5" fill={DANGER} />
            <text x="254" y="20" textAnchor="middle" fontSize="13" fontWeight="600" fill={DANGER}>{t.alert}</text>
          </g>
        )}
      </g>
      <g fontSize="13" fill={MUTED}>
        <line x1="72" x2="88" y1="138" y2="138" stroke={ACCENT} strokeWidth="2.5" />
        <text x="94" y="142">{t.actual}</text>
        <line x1="180" x2="196" y1="138" y2="138" stroke={MUTED} strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="202" y="142">{t.forecast}</text>
      </g>
    </svg>
  );
}

/* 5. Copies of a spreadsheet; then: code -> build -> test -> cloud */
const PIPELINE_PHASES = [900, 1000, 1000, 1000, 3000];
const PIPELINE_ICONS = [Code, Package, FlaskConical, Cloud];

function PipelineScene({ lang, playing, isBefore }: SceneProps) {
  const t = sceneText[lang];
  const { phase, cycle } = usePhase(PIPELINE_PHASES, playing && !isBefore);

  if (isBefore)
    return (
      <svg {...svgProps}>
        <Tiles />
        <Sprite name="workstation" {...floorAt(52, 104)} unit={17} />
        {t.copies.map((name, i) => (
          <g key={name} transform={`translate(${134 + (i % 2) * 92} ${14 + Math.floor(i / 2) * 68})`}>
            <g className="scene-pop" style={{ animationDelay: `${0.3 + i * 0.55}s` }}>
              <rect width="82" height="58" rx="6" fill="var(--color-surface)" stroke={i > 1 ? DANGER : "var(--color-scene-line)"} strokeWidth="1.5" />
              <path d="M8 12H74M8 22H74M8 32H74M30 7V37M52 7V37" stroke={MUTED} strokeOpacity="0.6" strokeWidth="1.2" />
              <text x="41" y="51" textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT}>{name}</text>
            </g>
          </g>
        ))}
      </svg>
    );

  return (
    <div className="relative h-full">
      {/* From the desk where the software is written to the servers that run it */}
      <svg viewBox="0 0 320 84" aria-hidden="true" className="absolute inset-x-0 top-1 h-[58%] w-full">
        <Tiles />
        <ellipse cx="270" cy="62" rx="46" ry="19" fill={ACCENT} fillOpacity={phase === 4 ? 0.3 : 0.08} style={{ transition: "fill-opacity .5s" }} />
        <Sprite name="workstation" {...floorAt(48, 62)} unit={14} />
        <Sprite name="racks" {...floorAt(266, 62)} unit={10} />
      </svg>
      <div key={cycle} className="absolute inset-x-0 bottom-3 flex items-center px-3">
        <div className="absolute inset-x-[calc(12.5%+0.5rem)] top-5 h-0.5 bg-(--color-scene-line)">
          <div
            className="h-full origin-left bg-(--color-accent)"
            style={{ transform: `scaleX(${Math.min(phase, 3) / 3})`, transition: "transform .7s ease-in-out" }}
          />
        </div>
        {PIPELINE_ICONS.map((Icon, i) => {
          const isDone = i < phase;
          const isActive = i === phase;
          return (
            <div key={i} className="relative flex flex-1 flex-col items-center gap-2 text-xs text-(--color-text-muted)">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                  isDone || isActive ? "border-(--color-accent) text-(--color-accent)" : "border-(--color-scene-line)"
                } bg-(--color-surface)`}
                style={{ transform: isActive ? "translateY(-4px) scale(1.08)" : "none", transition: "transform .4s cubic-bezier(.3,1.7,.5,1), color .3s, border-color .3s" }}
              >
                {isDone ? <Check size={18} className="scene-pop" /> : <Icon size={18} />}
              </span>
              {t.pipeline[i]}
            </div>
          );
        })}
        {phase === 4 && (
          <span className="scene-pop absolute inset-x-0 -top-14 mx-auto flex w-fit items-center gap-1.5 rounded-full bg-(--color-accent-soft) px-2.5 py-1 text-xs font-semibold text-(--color-accent)">
            <span className="h-1.5 w-1.5 rounded-full bg-(--color-accent)" /> {t.live}
          </span>
        )}
      </div>
    </div>
  );
}

const scenes: Record<ServiceSceneName, ComponentType<SceneProps>> = {
  cpu: DataFlowScene,
  "cloud-check": AgentScene,
  server: VisionScene,
  book: EnergyScene,
  code: PipelineScene,
};

// The need, then one full round of the scene's own story
const NEED_MS = 4200;
const total = (phases: readonly number[]) => phases.reduce((sum, ms) => sum + ms, 0);
const STATES: Record<ServiceSceneName, readonly number[]> = {
  cpu: [NEED_MS, 7000],
  "cloud-check": [NEED_MS, total(AGENT_PHASES)],
  server: [NEED_MS, total(VISION_PHASES)],
  book: [NEED_MS, total(ENERGY_PHASES)],
  code: [NEED_MS, total(PIPELINE_PHASES)],
};

export default function ServiceScene({ name, lang, playing }: Omit<SceneProps, "isBefore"> & { name: ServiceSceneName }) {
  const Scene = scenes[name];
  const t = sceneText[lang];
  const { phase, cycle } = usePhase(STATES[name], playing);
  return (
    <div className="flex h-full flex-col">
      <ol className="flex gap-1.5 p-2 text-xs leading-tight">
        {[t.before, t.after].map((label, i) => (
          <li key={label} className={`flex items-center rounded-lg px-2.5 py-1.5 transition-[flex-grow,background-color,color] duration-500 ${i !== phase ? "grow-0 text-(--color-text-muted)" : i === 0 ? "grow bg-(--color-danger-soft) text-(--color-text)" : "grow bg-(--color-accent-soft) text-(--color-text)"}`}>
            <span>
              <strong className={i !== phase ? "font-medium" : i === 0 ? "text-(--color-danger)" : "text-(--color-accent)"}>{label}</strong>
              {i === phase && <span className="scene-pop">: {t.serviceStates[name][i]}</span>}
            </span>
          </li>
        ))}
      </ol>
      {/* A new round starts the story over */}
      <div key={cycle} className="min-h-0 grow">
        <Scene lang={lang} playing={playing} isBefore={phase === 0} />
      </div>
    </div>
  );
}
