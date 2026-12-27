import { useState } from "react";
import { focusRing } from "../../styles/focusRing";
import { floorAt } from "../iso";
import { Sprite } from "../Sprite";
import { usePhase } from "../usePhase";
import { platformText } from "./text";
import { ACCENT, Box, DANGER, INFO, LINE, MUTED, Pill, Pop, SOFT, SURFACE, Svg, T, TEXT, Tick, useStep, useStory, WARNING, type PlatformSceneProps } from "./parts";

/* Contract: scan, risky clauses, approvals in order, verification code */
const CONTRACT_PHASES = [1700, 1900, 1500, 900, 900, 900, 4200];
const CONTRACT_STEPS = [0, 1, 1, 1, 1, 1, 2] as const;
const CLAUSES = [120, 146, 98, 138, 120, 146, 84, 130];
const RISKY = [2, 5];
const CODE = Array.from({ length: 25 }, (_, i) => (i * 7 + (i >> 2) * 3) % 5 < 3);

export function ContractScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].contract;
  const { phase, cycle } = useStory(CONTRACT_PHASES, CONTRACT_STEPS, props);

  return (
    <Svg key={cycle}>
      <g className="platform-drop">
        <Box x="20" y="16" width="190" height="268" rx="10" />
        <T x="36" y="44" fontWeight="600">{t.file}</T>
        {CLAUSES.map((width, i) => {
          const isRisky = phase >= 2 && RISKY.includes(i);
          return (
            <g key={i}>
              {isRisky && <rect x="28" y={61 + i * 27} width="174" height="22" rx="5" fill="none" stroke={WARNING} strokeWidth="2" className="scene-pop" />}
              <rect x="36" y={68 + i * 27} width={width} height="8" rx="4" fill={isRisky ? WARNING : LINE} />
            </g>
          );
        })}
      </g>
      {phase === 1 && <rect x="20" y="52" width="190" height="4" rx="2" fill={ACCENT} className="platform-scan" />}
      {phase >= 2 && <Pop><Pill x={248} y={18} width={150} color={WARNING}>{t.risk}</Pill></Pop>}
      <path d="M267 88V188" stroke={LINE} strokeWidth="3" />
      {t.approvers.map((name, i) => {
        const y = 82 + i * 50;
        const isDone = phase >= i + 4;
        const isNext = phase === i + 3;
        return (
          <g key={name}>
            <circle cx="267" cy={y} r="17" fill={isDone ? ACCENT : SURFACE} stroke={isDone || isNext ? ACCENT : LINE} strokeWidth="2.5" />
            {isDone ? <Pop><Tick x={266} y={y} color={SURFACE} /></Pop> : <T x="267" y={y + 5} textAnchor="middle" fill={isNext ? ACCENT : MUTED}>{i + 1}</T>}
            <T x="298" y={y + 5} fontSize="15" fontWeight={isDone || isNext ? 600 : 400} fill={isDone || isNext ? TEXT : MUTED}>{name}</T>
          </g>
        );
      })}
      {phase === 6 && (
        <Pop>
          <Box x="248" y="218" width="216" height="66" stroke={ACCENT} />
          {CODE.map((on, i) => on && <rect key={i} x={260 + (i % 5) * 9} y={229 + Math.floor(i / 5) * 9} width="8" height="8" fill={TEXT} />)}
          <T x="320" y="247" fontWeight="700" fill={ACCENT}>{t.code}</T>
          <T x="320" y="269" fill={MUTED} letterSpacing="1.5">K7-4Q2-X9</T>
        </Pop>
      )}
    </Svg>
  );
}

/* Agents: the question finds the right agent, the agent asks the data and answers with a chart.
   The visitor can pick a question; without a choice the questions take turns. */
const AGENT_PHASES = [2100, 1300, 1700, 4600];
const AGENT_STEPS = [0, 1, 1, 2] as const;
const BAR_NAMES = ["A", "B", "C", "D"];
// `agent` is the place in `names`, `best` the bar that the answer is about; same order as `questions`
const QUESTIONS = [
  { agent: 0, bars: [44, 62, 38, 51], best: 1 },
  { agent: 1, bars: [58, 56, 61, 42], best: 3 },
  { agent: 2, bars: [34, 42, 60, 20], best: 2 },
];

export function AgentsScene({ lang, playing, onInteract, onStep }: PlatformSceneProps) {
  const t = platformText[lang].agents;
  // `round` restarts the scene when the same question is picked again
  const [choice, setChoice] = useState<{ question: number; round: number } | null>(null);

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <AgentsAnswer key={choice?.round} lang={lang} playing={playing} onStep={onStep} question={choice?.question} />
      </div>
      <div className="flex items-center justify-center gap-1.5 pt-2 text-xs md:gap-2 text-(--color-text-muted)">
        <span className="max-md:sr-only">{t.ask}</span>
        {t.questions.map(({ text }, i) => (
          <button
            key={text}
            type="button"
            aria-label={text}
            aria-pressed={choice?.question === i}
            onClick={() => {
              setChoice((last) => ({ question: i, round: (last?.round ?? 0) + 1 }));
              onInteract?.();
            }}
            className={`cursor-pointer rounded-full border px-2.5 py-1.5 font-medium md:px-3 ${focusRing} ${choice?.question === i ? "border-(--color-accent) bg-(--color-accent-soft) text-(--color-text)" : "border-(--color-scene-line) bg-(--color-surface) text-(--color-text) hover:border-(--color-accent)"}`}
          >
            {t.names[QUESTIONS[i].agent]}
          </button>
        ))}
      </div>
    </div>
  );
}

function AgentsAnswer({ lang, playing, onStep, question }: PlatformSceneProps & { question?: number }) {
  const t = platformText[lang].agents;
  const state = usePhase(AGENT_PHASES, playing);
  const { cycle } = state;
  // A question picked while the scenes are paused is answered at once
  const phase = question !== undefined && !playing ? AGENT_PHASES.length - 1 : state.phase;
  useStep(AGENT_STEPS[phase], onStep);
  const current = question ?? cycle % QUESTIONS.length;
  const { agent, bars, best } = QUESTIONS[current];
  const agentX = 63 + agent * 118;

  return (
    <Svg key={cycle}>
      <rect x="86" y="12" width="308" height="38" rx="19" fill={SURFACE} stroke={ACCENT} strokeWidth="1.5" />
      <T x="240" y="36" textAnchor="middle" fontSize="15" className="scene-type">{t.questions[current].text}</T>
      {t.names.map((name, i) => {
        const x = 63 + i * 118;
        const isChosen = i === agent && phase >= 1;
        return (
          <g key={name} style={{ opacity: phase >= 1 && !isChosen ? 0.4 : 1, transition: "opacity .4s" }}>
            <path d={`M240 50C240 74,${x} 60,${x} 76`} fill="none" stroke={isChosen ? ACCENT : LINE} strokeWidth="2" strokeDasharray={isChosen ? undefined : "4 4"} />
            <ellipse cx={x} cy="122" rx="38" ry="13" fill={isChosen ? ACCENT : MUTED} fillOpacity={isChosen ? 0.28 : 0.12} stroke={isChosen ? ACCENT : LINE} strokeWidth="1.5" />
            <Sprite name="agent" {...floorAt(x, 122)} unit={12.5} />
            <T x={x} y="146" textAnchor="middle" fontWeight={isChosen ? 700 : 400} fill={isChosen ? ACCENT : MUTED}>{name}</T>
          </g>
        );
      })}
      {phase >= 2 && (
        <Pop>
          <path d={`M${agentX} 156C${agentX} 184,63 174,63 198`} fill="none" stroke={ACCENT} strokeWidth="2" strokeDasharray="4 4" />
          <Sprite name="storage" {...floorAt(60, 266)} unit={13.5} />
          <T x="63" y="292" textAnchor="middle" fontSize="12.5" fill={MUTED}>{t.source}</T>
        </Pop>
      )}
      {phase === 2 && [0, 1, 2].map((i) => <circle key={i} r="5" fill={INFO} className="scene-packet" style={{ offsetPath: 'path("M100 240C130 240,130 220,164 220")', animationDuration: "1s", animationDelay: `${i * 0.3}s` }} />)}
      {phase === 3 && (
        <Pop>
          <Box x="124" y="168" width="340" height="118" rx="14" stroke={ACCENT} />
          <T x="140" y="194" fontSize="15" fontWeight="600">{t.questions[current].answer}</T>
          {bars.map((value, i) => (
            <g key={i}>
              <rect x={150 + i * 78} y={264 - value * 0.9} width="50" height={value * 0.9} rx="4" fill={i === best ? ACCENT : LINE} className="story-bar" style={{ animationDelay: `${0.3 + i * 0.12}s` }} />
              <T x={175 + i * 78} y="279" textAnchor="middle" fontSize="12.5" fill={i === best ? ACCENT : MUTED}>{t.questions[current].bar} {BAR_NAMES[i]}</T>
            </g>
          ))}
        </Pop>
      )}
    </Svg>
  );
}

/* Invoice: mail in, fields read, the month appears on the energy board */
const INVOICE_PHASES = [1500, 1900, 2000, 4200];
const INVOICE_STEPS = [0, 1, 1, 2] as const;
const MONTHS = [58, 74, 66, 92];

export function InvoiceScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].invoice;
  const { phase, cycle } = useStory(INVOICE_PHASES, INVOICE_STEPS, props);

  return (
    <Svg key={cycle}>
      {phase === 0 ? (
        <g className="platform-drop" fill={SURFACE} stroke={ACCENT} strokeWidth="2.5" strokeLinejoin="round">
          <rect x="24" y="104" width="116" height="80" rx="8" />
          <path d="M26 110L82 152L138 110" fill="none" />
          <circle cx="140" cy="104" r="12" fill={DANGER} stroke="none" />
          <T x="140" y="109" textAnchor="middle" fontWeight="700" fill={SURFACE} stroke="none">1</T>
        </g>
      ) : (
        <Pop>
          <Box x="16" y="44" width="132" height="212" rx="10" />
          <T x="30" y="74" fontSize="15" fontWeight="700">{t.title}</T>
          {t.fields.map((field, i) => (
            <g key={field}>
              <rect x="30" y={94 + i * 38} width={[62, 46, 74, 54][i]} height="8" rx="4" fill={LINE} />
              <rect x="30" y={107 + i * 38} width={[94, 70, 84, 100][i]} height="10" rx="4" fill={phase >= 2 ? ACCENT : MUTED} style={{ transition: `fill .3s ${i * 0.2}s` }} />
            </g>
          ))}
        </Pop>
      )}
      {phase === 1 && <rect x="16" y="52" width="132" height="4" rx="2" fill={ACCENT} className="platform-scan" />}
      {phase >= 2 &&
        t.fields.map((field, i) => (
          <Pop key={field} delay={i * 0.25}>
            <path d={`M130 ${112 + i * 38}C150 ${112 + i * 38},146 ${70 + i * 60},164 ${70 + i * 60}`} fill="none" stroke={ACCENT} strokeWidth="1.5" strokeDasharray="4 4" />
            <Box x="164" y={46 + i * 60} width="122" height="48" />
            <T x="176" y={66 + i * 60} fontSize="12.5" fill={MUTED}>{field}</T>
            <T x="176" y={84 + i * 60} fontWeight="700">{t.values[i]}</T>
          </Pop>
        ))}
      <Box x="318" y="44" width="148" height="212" rx="10" stroke={phase === 3 ? ACCENT : LINE} />
      <T x="332" y="72" fontWeight="600">{t.board}</T>
      <line x1="332" x2="452" y1="232" y2="232" stroke={LINE} />
      {MONTHS.map((value, i) => {
        const isNew = i === 3;
        if (isNew && phase < 3) return <rect key={i} x="426" y="142" width="22" height="90" rx="3" fill="none" stroke={LINE} strokeDasharray="4 4" />;
        return <rect key={i} x={336 + i * 30} y={232 - value * 1.45} width="22" height={value * 1.45} rx="3" fill={isNew ? ACCENT : LINE} className={isNew ? "story-bar" : undefined} />;
      })}
      {phase === 3 && <circle r="6" className="scene-packet" fill={ACCENT} style={{ offsetPath: 'path("M286 190H318")', animationDuration: "1.1s" }} />}
    </Svg>
  );
}

/* Strategic radar: the sweep finds a signal, the score decides what to read first */
const RADAR_PHASES = [1500, 1500, 1500, 4600];
const RADAR_STEPS = [0, 1, 1, 2] as const;
const SIGNALS = [
  { x: 178, y: 104, factors: "5 × 4 × 1.0", score: 20, color: DANGER },
  { x: 170, y: 200, factors: "4 × 3 × 0.8", score: 9.6, color: WARNING },
  { x: 76, y: 176, factors: "3 × 2 × 0.5", score: 3, color: INFO },
];

export function RadarScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].radar;
  const { phase, cycle } = useStory(RADAR_PHASES, RADAR_STEPS, props);
  const number = new Intl.NumberFormat(lang === "tr" ? "tr-TR" : "en-US");

  return (
    <Svg key={cycle}>
      {[112, 76, 40].map((r) => <circle key={r} cx="128" cy="150" r={r} fill="none" stroke={LINE} />)}
      <path d="M16 150H240M128 38V262" stroke="var(--color-border)" />
      <g className="platform-sweep" style={{ transformOrigin: "128px 150px" }}>
        <path d="M128 150V38A112 112 0 0 0 48.8 70.8Z" fill={SOFT} />
        <path d="M128 150V38" stroke={ACCENT} strokeWidth="2.5" />
      </g>
      {SIGNALS.map((s, i) => {
        if (phase < i + 1) return null;
        const y = 52 + i * 78;
        return (
          <g key={i}>
            <circle cx={s.x} cy={s.y} r="7" fill={s.color} className="scene-pop" />
            <circle cx={s.x} cy={s.y} r="13" fill="none" stroke={s.color} className="scene-blink" />
            <Pop delay={0.2}>
              <Box x="268" y={y} width="200" height="66" stroke={s.color} />
              <T x="282" y={y + 25} fontWeight="700">{t.signals[i]}</T>
              <T x="282" y={y + 49} fontSize="13" fill={MUTED}>{lang === "tr" ? s.factors.replace(".", ",") : s.factors}</T>
              <T x="456" y={y + 27} textAnchor="end" fontSize="19" fontWeight="700" fill={s.color}>{number.format(s.score)}</T>
              <T x="456" y={y + 49} textAnchor="end" fontSize="13" fontWeight="600" fill={s.color}>{t.levels[i]}</T>
            </Pop>
          </g>
        );
      })}
      <T x="468" y="34" textAnchor="end" fontSize="13" fill={MUTED}>{t.columns}</T>
    </Svg>
  );
}
