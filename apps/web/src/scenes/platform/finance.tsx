import { floorAt } from "../iso";
import { Sprite } from "../Sprite";
import { platformText } from "./text";
import { ACCENT, Box, DANGER, DANGER_SOFT, INFO, LINE, MUTED, moveTo, Pill, Pop, SOFT, SURFACE, Svg, T, TEXT, Tick, useStory, WARNING, type PlatformSceneProps } from "./parts";

/* Gross margin bridge: each block lands where the previous one ended */
const MARGIN_PHASES = [1700, 800, 800, 800, 800, 4400];
const MARGIN_STEPS = [0, 1, 1, 1, 1, 2] as const;
const STEPS = [100, 18, -26, 9, 14];
const BARS = [
  ...STEPS.map((value, i) => {
    const start = i === 0 ? 0 : STEPS.slice(0, i).reduce((sum, v) => sum + v, 0);
    return { value, from: Math.min(start, start + value), size: Math.abs(value), end: start + value };
  }),
  { value: 115, from: 0, size: 115, end: 115 },
];
const marginY = (value: number) => 254 - value * 1.7;

export function MarginScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].margin;
  const { phase, cycle } = useStory(MARGIN_PHASES, MARGIN_STEPS, props);

  return (
    <Svg key={cycle}>
      <line x1="16" x2="464" y1="254" y2="254" stroke={LINE} />
      {BARS.map(({ value, from, size, end }, i) => {
        const x = 20 + i * 76;
        const isTotal = i === 0 || i === BARS.length - 1;
        const color = isTotal ? INFO : value < 0 ? DANGER : ACCENT;
        return (
          <g key={i}>
            <T x={x + 30} y="276" textAnchor="middle" fill={MUTED}>{t.bars[i]}</T>
            {i <= phase && (
              <g className="platform-drop">
                <rect x={x} y={marginY(from + size)} width="60" height={size * 1.7} rx="4" fill={color} />
                <T x={x + 30} y={marginY(from + size) - 9} textAnchor="middle" fontSize="16" fontWeight="700" fill={color}>{isTotal ? value : value > 0 ? `+${value}` : `−${size}`}</T>
              </g>
            )}
            {i < phase && <line x1={x + 60} x2={x + 76} y1={marginY(end)} y2={marginY(end)} stroke={TEXT} strokeWidth="1.5" strokeDasharray="3 3" />}
          </g>
        );
      })}
    </Svg>
  );
}

/* Receivables: invoices fall into ageing buckets, then customers are checked against their limit */
const RECEIVABLE_PHASES = [2600, 1500, 4200];
const RECEIVABLE_STEPS = [0, 1, 2] as const;
const BUCKETS = [6, 4, 3, 2];
const BUCKET_COLORS = [ACCENT, INFO, WARNING, DANGER];
const CUSTOMERS = [["A", 62], ["B", 118], ["C", 41]] as const;

export function ReceivablesScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].receivables;
  const { phase, cycle } = useStory(RECEIVABLE_PHASES, RECEIVABLE_STEPS, props);

  return (
    <Svg key={cycle}>
      {BUCKETS.map((count, i) => {
        const x = 12 + i * 70;
        return (
          <g key={i}>
            <path d={`M${x} 82V250H${x + 60}V82`} fill="none" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
            {Array.from({ length: count }, (_, k) => (
              <rect key={k} x={x + 7} y={228 - k * 23} width="46" height="18" rx="4" fill={BUCKET_COLORS[i]} className="platform-drop" style={{ animationDelay: `${k * 0.3 + i * 0.12}s` }} />
            ))}
            <T x={x + 30} y="272" textAnchor="middle" fontSize="12.5" fill={MUTED}>{t.buckets[i]}</T>
          </g>
        );
      })}
      <line x1="424" x2="424" y1="66" y2="250" stroke={MUTED} strokeDasharray="4 4" />
      <T x="424" y="272" textAnchor="middle" fontSize="13" fill={MUTED}>{t.limit}</T>
      {CUSTOMERS.map(([name, share], i) => {
        const isOver = share > 100 && phase === 2;
        const y = 72 + i * 62;
        return (
          <g key={name}>
            <T x="308" y={y + 14} fontSize="13" fontWeight={isOver ? 700 : 400} fill={isOver ? DANGER : TEXT}>{t.customer} {name}</T>
            <rect x="308" y={y + 24} width={phase === 0 ? 4 : share * 1.16} height="16" rx="5" fill={isOver ? DANGER : ACCENT} style={{ transition: `width 1s ${i * 0.15}s, fill .3s` }} />
          </g>
        );
      })}
      {phase === 2 && <Pop><Pill x={320} y={22} width={132} color={DANGER}>{t.over}</Pill></Pop>}
    </Svg>
  );
}

/* Payables: one payment closes the oldest items first, the rest is planned in the calendar */
const PAYABLE_PHASES = [1700, 1100, 900, 900, 1100, 4200];
const PAYABLE_STEPS = [0, 1, 1, 1, 1, 2] as const;
const ITEMS = [40, 30, 50, 20];
const PAID = [40, 30, 20, 0];
const WEEKS = [0, 30, 0, 20];

export function PayablesScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].payables;
  const { phase, cycle } = useStory(PAYABLE_PHASES, PAYABLE_STEPS, props);
  const remaining = 90 - PAID.slice(0, Math.max(phase - 1, 0)).reduce((sum, v) => sum + v, 0);

  return (
    <Svg key={cycle}>
      <T x="16" y="26" fill={MUTED}>{t.items}</T>
      {ITEMS.map((amount, i) => {
        const x = 16 + ITEMS.slice(0, i).reduce((sum, v) => sum + v * 2.9 + 12, 0);
        const width = amount * 2.9;
        const isClosed = phase >= i + 2 && PAID[i] === amount;
        return (
          <g key={i}>
            <rect x={x} y="86" width={width} height="50" rx="8" fill={DANGER_SOFT} stroke={DANGER} strokeWidth="1.5" />
            <rect x={x} y="86" width={phase >= i + 2 ? PAID[i] * 2.9 : 0} height="50" rx="8" fill={ACCENT} style={{ transition: "width .7s" }} />
            {isClosed ? <Pop delay={0.5}><Tick x={x + width / 2} y={111} color={SURFACE} /></Pop> : <T x={x + width - 10} y="116" textAnchor="end" fontWeight="700">{amount - (phase >= i + 2 ? PAID[i] : 0)}</T>}
            <T x={x + width / 2} y="156" textAnchor="middle" fontSize="13" fill={MUTED}>{t.months[i]}</T>
          </g>
        );
      })}
      {phase >= 1 && phase < 5 && (
        <g style={moveTo([0, 0, 0, 124, 230][phase], 0, 0.6)}>
          <Pop><Pill x={16} y={44} width={118}>{`${t.payment} ${remaining}`}</Pill></Pop>
        </g>
      )}
      <T x="16" y="192" fill={MUTED}>{t.calendar}</T>
      {WEEKS.map((amount, i) => {
        const x = 16 + i * 114;
        return (
          <g key={i}>
            <Box x={x} y="204" width="106" height="78" />
            <T x={x + 12} y="226" fontSize="13" fill={MUTED}>{t.week}{i + 1}</T>
            {phase === 5 && amount > 0 && (
              <Pop delay={i * 0.15}>
                <rect x={x + 10} y="238" width="86" height="32" rx="6" fill={SOFT} stroke={ACCENT} />
                <T x={x + 53} y="259" textAnchor="middle" fontWeight="700" fill={ACCENT}>{amount}</T>
              </Pop>
            )}
          </g>
        );
      })}
    </Svg>
  );
}

/* Cost savings: every project adds a coin, then the weekly summary writes itself */
const SAVING_PHASES = [1700, 1200, 1200, 1200, 4600];
const SAVING_STEPS = [0, 1, 1, 1, 2] as const;
const TOTALS = [0, 120, 210, 340, 340];
const TARGET = 400;

export function SavingsScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].savings;
  const { phase, cycle } = useStory(SAVING_PHASES, SAVING_STEPS, props);

  return (
    <Svg key={cycle}>
      {t.projects.map((name, i) => {
        const y = 20 + i * 54;
        const isDone = phase > i;
        return (
          <g key={name}>
            <Box x="16" y={y} width="164" height="42" stroke={isDone ? ACCENT : LINE} />
            <T x="30" y={y + 26}>{name}</T>
            {isDone ? <Pop><Tick x={160} y={y + 21} /></Pop> : <circle cx="160" cy={y + 21} r="5" fill={LINE} />}
            {phase === i + 1 && <circle r="10" fill={WARNING} stroke={SURFACE} strokeWidth="2" className="platform-coin" style={{ offsetPath: `path("M184 ${y + 21}Q270 ${y - 50} 322 62")` }} />}
          </g>
        );
      })}
      <g key={phase} className={phase > 0 && phase < 4 ? "platform-gulp" : undefined} fill={SOFT} stroke={ACCENT} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M264 108C264 80,292 66,324 66C340 66,352 70,361 77L380 70L377 90Q383 96 385 104H396V126H383Q377 138 365 144V160H345V150H305V160H285V144Q264 132 264 108Z" />
        <path d="M264 104Q250 104 252 92" fill="none" />
        <path d="M306 76H338" />
        <circle cx="362" cy="100" r="2.5" fill={ACCENT} />
      </g>
      <T x="436" y="104" textAnchor="middle" fill={MUTED}>{t.total}</T>
      <T x="436" y="130" textAnchor="middle" fontSize="21" fontWeight="700" fill={ACCENT}>{TOTALS[phase]}K</T>
      <rect x="212" y="172" width="196" height="7" rx="3.5" fill={LINE} />
      <rect x="212" y="172" width={(TOTALS[phase] / TARGET) * 196} height="7" rx="3.5" fill={ACCENT} style={{ transition: "width .8s .5s" }} />
      <T x="464" y="180" textAnchor="end" fontSize="12" fill={MUTED}>{t.target}</T>
      <Box x="16" y="188" width="448" height="96" stroke={phase === 4 ? ACCENT : LINE} />
      <T x="32" y="214" fontSize="13" fontWeight="600" fill={phase === 4 ? ACCENT : MUTED}>{t.summary}</T>
      {t.lines.map((line, i) =>
        phase === 4 ? (
          <T key={line} x="32" y={240 + i * 25} fontSize="15" className="scene-type" style={{ animationDelay: `${i * 1.6}s` }}>{line}</T>
        ) : (
          <rect key={line} x="32" y={231 + i * 25} width={i ? 200 : 270} height="8" rx="4" fill="var(--color-border)" />
        ),
      )}
      {phase === 4 && <Pop delay={3}><Pill x={318} y={246} width={134} color={WARNING}>{t.decision}</Pill></Pop>}
    </Svg>
  );
}

/* Purchasing agent: one request goes to several suppliers, their quotes come back and are compared, the buyer decides */
const PURCHASING_PHASES = [1700, 1700, 2400, 4600];
const PURCHASING_STEPS = [0, 1, 1, 2] as const;
const QUOTES = [96, 84, 100]; // compared with the highest one
const LOWEST = 1;

export function PurchasingScene(props: PlatformSceneProps) {
  const { lang } = props;
  const t = platformText[lang].purchasing;
  const { phase, cycle } = useStory(PURCHASING_PHASES, PURCHASING_STEPS, props);
  const number = new Intl.NumberFormat(lang === "tr" ? "tr-TR" : "en-US");

  return (
    <Svg key={cycle}>
      <g className="platform-drop">
        <Box x="16" y="70" width="130" height="150" rx="10" stroke={phase === 0 ? ACCENT : LINE} />
        <T x="30" y="97" fontWeight="700">{t.request}</T>
        {t.items.map((item, i) => (
          <g key={item}>
            <circle cx="36" cy={125 + i * 32} r="5" fill={phase > 0 ? ACCENT : LINE} />
            <T x="50" y={130 + i * 32} fontSize="13.5">{item}</T>
          </g>
        ))}
      </g>
      <path d="M146 145H176" stroke={phase > 0 ? ACCENT : LINE} strokeWidth="2" strokeDasharray="4 4" />
      <ellipse cx="212" cy="172" rx="36" ry="13" fill={ACCENT} fillOpacity={phase > 0 ? 0.28 : 0.1} stroke={phase > 0 ? ACCENT : LINE} strokeWidth="1.5" />
      <Sprite name="agent" {...floorAt(212, 172)} unit={13} />
      {QUOTES.map((quote, i) => {
        const y = 24 + i * 78;
        const path = `M250 145C278 145,272 ${y + 30},300 ${y + 30}`;
        const hasQuote = phase >= 2;
        const isBest = phase === 3 && i === LOWEST;
        return (
          <g key={i}>
            <path d={path} fill="none" stroke={phase > 0 ? ACCENT : LINE} strokeWidth="1.5" strokeDasharray="4 4" />
            {(phase === 1 || phase === 2) && (
              <circle r="5" fill={phase === 1 ? INFO : ACCENT} className="scene-packet" style={{ offsetPath: `path("${phase === 1 ? path : `M300 ${y + 30}C272 ${y + 30},278 145,250 145`}")`, animationDuration: "1.1s", animationDelay: `${i * 0.2}s` }} />
            )}
            <g opacity={phase === 3 && !isBest ? 0.55 : 1} style={{ transition: "opacity .4s" }}>
              <Box x="300" y={y} width="164" height="62" stroke={isBest ? ACCENT : LINE} strokeWidth={isBest ? 2.5 : 1} />
              <T x="314" y={y + 24} fontSize="13.5" fontWeight="600">{t.supplier} {"ABC"[i]}</T>
              {hasQuote ? (
                <Pop delay={i * 0.35}>
                  <T x="452" y={y + 24} textAnchor="end" fontWeight="700" fill={isBest ? ACCENT : TEXT}>₺ {number.format(quote * 10)}</T>
                  <rect x="314" y={y + 39} width={quote * 1.38} height="9" rx="4.5" fill={isBest ? ACCENT : LINE} />
                </Pop>
              ) : (
                <T x="314" y={y + 47} fontSize="12.5" fill={MUTED}>{t.waiting}</T>
              )}
            </g>
          </g>
        );
      })}
      {phase === 3 && (
        <>
          <Pop delay={0.4}><Pill x={164} y={82} width={96}>{t.best}: B</Pill></Pop>
          <Pop delay={1.6}><Pill x={134} y={254} width={190}>✓ {t.approve}</Pill></Pop>
        </>
      )}
    </Svg>
  );
}
