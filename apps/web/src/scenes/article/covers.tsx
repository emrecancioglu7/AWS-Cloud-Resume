import { useMediaQuery } from "../../hooks/useMediaQuery";
import type { Lang } from "../text";
import { floorAt, Tiles } from "../iso";
import { Sprite, WallScreen, type SpriteName } from "../Sprite";
import { ACCENT, floorWay, Machine, Packets, Picture, Tag, Way, WARNING, type Spot } from "./parts";

type Thing = { name: SpriteName; at: Spot; unit: number; /** The way takes the other side of the tiles */ yFirst?: boolean };
type Layout = { view: Spot; sources: Thing[]; center: Thing; targets: Thing[]; tags: { text: string; at: Spot; color?: string }[] };
type Cover = { wide: Layout; tall: Layout; /** What the machines send: raw values become green ones in the centre */ sends: "raw" | "ok"; hasHalo?: boolean };

// Old machines -> gateway -> screen
const GATEWAY: Cover = {
  sends: "raw",
  wide: {
    view: [720, 330],
    sources: [
      { name: "press-back", at: [215, 92], unit: 13 },
      { name: "cnc", at: [90, 165], unit: 13 },
      { name: "motor", at: [205, 265], unit: 12, yFirst: true },
    ],
    center: { name: "edge", at: [385, 190], unit: 17 },
    targets: [{ name: "screen", at: [590, 165], unit: 23 }],
    tags: [
      { text: "718", at: [262, 172], color: WARNING },
      { text: "71,8 °C", at: [492, 262], color: ACCENT },
    ],
  },
  tall: {
    view: [360, 300],
    sources: [
      { name: "press-back", at: [120, 78], unit: 9 },
      { name: "cnc", at: [48, 140], unit: 9 },
      { name: "motor", at: [92, 238], unit: 8.5, yFirst: true },
    ],
    center: { name: "edge", at: [190, 170], unit: 11.5 },
    targets: [{ name: "screen", at: [290, 140], unit: 14 }],
    tags: [
      { text: "718", at: [186, 62], color: WARNING },
      { text: "71,8 °C", at: [262, 232], color: ACCENT },
    ],
  },
};

// Machines -> one centre -> everyone who needs the data
const HUB: Cover = {
  sends: "ok",
  hasHalo: true,
  wide: {
    view: [720, 330],
    sources: [
      { name: "robot-base", at: [205, 88], unit: 13 },
      { name: "furnace", at: [80, 165], unit: 13 },
      { name: "press-back", at: [205, 262], unit: 13, yFirst: true },
    ],
    center: { name: "racks", at: [355, 180], unit: 17 },
    targets: [
      { name: "workstation", at: [520, 82], unit: 14 },
      { name: "screen", at: [635, 165], unit: 17 },
      { name: "agent", at: [525, 268], unit: 16, yFirst: true },
    ],
    tags: [{ text: "Unified Namespace", at: [362, 262], color: ACCENT }],
  },
  tall: {
    view: [360, 300],
    sources: [
      { name: "robot-base", at: [98, 70], unit: 9 },
      { name: "furnace", at: [38, 150], unit: 9 },
      { name: "press-back", at: [98, 240], unit: 9, yFirst: true },
    ],
    center: { name: "racks", at: [175, 155], unit: 11 },
    targets: [
      { name: "workstation", at: [262, 66], unit: 9.5 },
      { name: "screen", at: [315, 150], unit: 10 },
      { name: "agent", at: [262, 245], unit: 11, yFirst: true },
    ],
    tags: [{ text: "UNS", at: [180, 218], color: ACCENT }],
  },
};

const BARS = [22, 34, 28, 41, 36, 46];

type CoverProps = { lang: Lang; isSmall?: boolean };

function PlantCover({ cover, lang, isSmall = false }: CoverProps & { cover: Cover }) {
  const isWide = useMediaQuery("(min-width: 640px)") && !isSmall;
  const { view, sources, center, targets, tags } = isWide ? cover.wide : cover.tall;
  const ways = sources.map(({ at, yFirst }) => floorWay(at, center.at, yFirst));
  const outWays = targets.map(({ at, yFirst }) => floorWay(center.at, at, !yFirst));
  const [cx, cy] = center.at;

  const things = [...sources, center, ...targets].toSorted((a, b) => a.at[1] - b.at[1]);
  return (
    <Picture view={view} className="h-full">
      <Tiles />
      <ellipse cx={cx} cy={cy} rx={center.unit * 5.4} ry={center.unit * 2.9} fill={ACCENT} opacity="0.1" />
      <ellipse cx={cx} cy={cy} rx={center.unit * 5.4} ry={center.unit * 2.9} fill="none" stroke={ACCENT} strokeWidth="1.5" className="article-wave" />
      {ways.map((d) => (
        <Way key={d} d={d} color={cover.sends === "raw" ? WARNING : ACCENT} />
      ))}
      {outWays.map((d) => (
        <Way key={d} d={d} />
      ))}
      {ways.map((d, i) => (
        <Packets key={d} d={d} kind={cover.sends} seconds={3 + i * 0.4} />
      ))}
      {outWays.map((d, i) => (
        <Packets key={d} d={d} seconds={cover.hasHalo ? 2.6 : 2.2} count={i === 0 && !cover.hasHalo ? 3 : 2} />
      ))}
      {things.map((thing) =>
        thing.name === "screen" ? (
          <WallScreen key={thing.name} {...floorAt(...thing.at)} unit={thing.unit}>
            {BARS.map((height, i) => (
              <rect key={i} x={12 + i * 13} y={54 - height} width="8" height={height} rx="1.5" fill={ACCENT} opacity={0.45 + i * 0.1} className="article-bar" style={{ animationDelay: `${i * 0.25}s` }} />
            ))}
          </WallScreen>
        ) : (
          <Machine key={thing.name} {...thing} />
        ),
      )}
      {!isSmall &&
        tags.map(({ text, at, color }) => (
          <Tag key={text} at={at} color={color} size={14}>
            {lang === "en" ? text.replace(",", ".") : text}
          </Tag>
        ))}
      {isWide && !cover.hasHalo && <Sprite name="engineer" {...floorAt(655, 258)} unit={15} />}
    </Picture>
  );
}

export const GatewayCover = (props: CoverProps) => <PlantCover cover={GATEWAY} {...props} />;
export const HubCover = (props: CoverProps) => <PlantCover cover={HUB} {...props} />;
