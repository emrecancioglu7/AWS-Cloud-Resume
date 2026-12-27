import { Code, Cpu, Mail, ScanEye, Sparkles, Zap, type LucideIcon } from "lucide-react";
import { iso, IsoPlane, isoPath, isoPoints } from "./iso";
import { Press, Sprite, WeldingRobot } from "./Sprite";

const ACCENT = "var(--color-accent)";
const [W, D, SLAB] = [360, 230, 9]; // the floor
const concrete = (percent: number) => `color-mix(in srgb, var(--color-text-muted) ${percent}%, var(--color-surface))`;

// The services, in their order, each at the part of the plant it belongs to; `z` is the height of its sign
const SIGNS: { icon: LucideIcon; x: number; y: number; z: number }[] = [
  { icon: Cpu, x: 130, y: 45, z: 92 },
  { icon: Sparkles, x: 318, y: 145, z: 78 },
  { icon: ScanEye, x: 225, y: 50, z: 78 },
  { icon: Zap, x: 45, y: 45, z: 100 },
  { icon: Code, x: 85, y: 175, z: 84 },
];
const CORE = [190, 140] as const; // the data centre
const LANE = 98;
const ROUTES = [
  isoPath([[130, 70], [130, LANE], [CORE[0], LANE], CORE]),
  isoPath([[300, 140], CORE]),
  isoPath([[225, 70], [225, LANE], [CORE[0], LANE], CORE]),
  isoPath([[45, 70], [45, LANE], [CORE[0], LANE], CORE]),
  isoPath([[100, 165], [100, 140], CORE]),
  isoPath([[312, 70], [312, LANE], [CORE[0], LANE], CORE]),
];
// The way out: along the floor to the front edge, towards the e-mail button below the picture
const EXIT = 203;
const [mailX, exitY] = iso(EXIT, CORE[1]);
const MAIL_Y = 296;

// The page closes where it began: the plant of the hero, whose data runs together and leaves as one message.
export default function ContactScene() {
  return (
    <svg viewBox="-215 -88 540 424" className="h-full w-full">
      <polygon points={isoPoints([[0, D], [W, D], [W, D, -SLAB], [0, D, -SLAB]])} fill={concrete(34)} />
      <polygon points={isoPoints([[W, D], [W, 0], [W, 0, -SLAB], [W, D, -SLAB]])} fill={concrete(22)} />
      <polygon points={isoPoints([[0, 0], [W, 0], [W, D], [0, D]])} fill={concrete(14)} stroke={ACCENT} strokeOpacity="0.45" />
      <IsoPlane>
        <path d={[...Array.from({ length: 8 }, (_, i) => `M${(i + 1) * 40} 0V${D}`), ...Array.from({ length: 5 }, (_, i) => `M0 ${(i + 1) * 40}H${W}`)].join("")} stroke="var(--color-text-muted)" strokeWidth="0.8" opacity="0.18" />
      </IsoPlane>
      {ROUTES.map((d, i) => (
        <g key={d}>
          <path d={d} fill="none" stroke={ACCENT} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 6" />
          <circle r="5" fill={ACCENT} className="scene-packet" style={{ offsetPath: `path("${d}")`, animationDuration: "2.6s", animationDelay: `${i * 0.43}s` }} />
        </g>
      ))}
      {/* From the back to the front */}
      <Sprite name="silos" x={45} y={45} unit={12} />
      <Sprite name="cnc" x={130} y={45} unit={10} />
      <WeldingRobot x={225} y={50} unit={15} />
      <Press x={312} y={45} unit={11} />
      <Sprite name="racks" x={CORE[0]} y={CORE[1]} unit={11} />
      <Sprite name="workstation" x={85} y={175} unit={15} />
      <Sprite name="engineer" x={62} y={206} unit={12} />
      <Sprite name="desk" x={318} y={150} unit={12} />
      <Sprite name="technician" x={212} y={205} unit={12} />

      {SIGNS.map(({ icon: Icon, x, y, z }) => {
        const [px, py] = iso(x, y, z);
        return (
          <g key={x} transform={`translate(${px} ${py})`}>
            <path d="M0 15V26" stroke={ACCENT} strokeWidth="1.5" />
            <circle r="15" fill="var(--color-surface)" stroke={ACCENT} strokeWidth="1.5" />
            <Icon x={-8.5} y={-8.5} size={17} color={ACCENT} />
          </g>
        );
      })}
      <path d={`M${mailX} ${exitY}V${MAIL_Y}`} stroke={ACCENT} strokeWidth="3" strokeDasharray="4 6" className="graph-flow" />
      <g transform={`translate(${mailX} ${MAIL_Y})`}>
        <circle r="36" fill="var(--color-accent-soft)" className="scene-blink" style={{ animationDuration: "2.5s" }} />
        <circle r="26" fill={ACCENT} />
        <Mail x={-13} y={-13} size={26} color="var(--color-bg)" />
      </g>
    </svg>
  );
}
