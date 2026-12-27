import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Database, Star, type LucideIcon } from "lucide-react";
import { formatMinutes, moduleSavings } from "../data/timeSaved";
import type { Language } from "../i18n/LanguageContext";
import type { ModuleId } from "../scenes/platform/text";
import { focusRing } from "../styles/focusRing";

type Group = { name: string; modules: readonly { id: ModuleId; name: string; story: readonly string[] }[] };
type PlatformMapProps = {
  groups: readonly Group[];
  /** One per group */
  colors: readonly string[];
  icons: Record<ModuleId, LucideIcon>;
  featured: readonly ModuleId[];
  text: { core: string; featured: string };
  lang: Language;
  isWide: boolean;
  /** Data runs along the lines only while the map is the picture on show */
  isShown: boolean;
  onPick: (id: ModuleId) => void;
};

const ROWS = 12;
// Two groups on each side of the data core, one below the other; rows count from the top
const PLACES = [
  { side: "left", row: 0.25 },
  { side: "right", row: 0.75 },
  { side: "left", row: 6.75 },
  { side: "right", row: 7.25 },
] as const;

// The whole platform at a glance: one data core feeding every module. Pointing at a module follows its
// line and shows its result in the core; picking it opens its scene.
export function PlatformMap({ groups, colors, icons, featured, text, lang, isWide, isShown, onPick }: PlatformMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [pointed, setPointed] = useState<ModuleId | null>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => setSize({ width: contentRect.width, height: contentRect.height }));
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const column = isWide ? 0.31 : 0.41; // width of a side, as a fraction of the map
  const { width, height } = size;
  const lines = groups.flatMap(({ modules }, g) =>
    modules.map(({ id }, i) => {
      const x = (PLACES[g].side === "left" ? column : 1 - column) * width;
      const y = ((PLACES[g].row + 1.5 + i) / ROWS) * height;
      const middle = (x + width / 2) / 2;
      return { id, color: colors[g], d: `M${width / 2} ${height / 2}C${middle} ${height / 2} ${middle} ${y} ${x} ${y}` };
    }),
  );
  // Phones have no pointer to hover with, and their core has no room for a sentence
  const group = isWide ? groups.findIndex(({ modules }) => modules.some(({ id }) => id === pointed)) : -1;
  const shown = groups[group]?.modules.find(({ id }) => id === pointed);

  const cardWidth = Math.min((1 - 2 * column) * width - 24, 340);

  return (
    <div ref={ref} className="relative h-full w-full">
      {width > 0 && (
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
          {lines.map(({ id, color, d }, i) => {
            const isFeatured = featured.includes(id);
            const opacity = shown ? (id === shown.id ? 1 : 0.12) : isFeatured ? 0.85 : 0.4;
            return (
              <g key={id} style={{ opacity, transition: "opacity .25s" }}>
                <path d={d} fill="none" stroke={color} strokeWidth={id === shown?.id ? 3 : isFeatured ? 2 : 1.4} />
                {isShown && <circle r={isWide ? 4 : 2.5} fill={color} className="scene-packet" style={{ offsetPath: `path("${d}")`, animationDelay: `${((i * 7) % 16) * 0.15}s` }} />}
              </g>
            );
          })}
        </svg>
      )}

      {/* The core opens into a card with the result of the module that is pointed at */}
      <div
        className={`absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden border-2 bg-(--color-surface) text-center transition-all duration-300 ${
          shown ? "h-40 rounded-3xl" : "h-10 w-10 rounded-[5rem] md:h-32 md:w-32"
        }`}
        style={{ borderColor: colors[group] ?? "var(--color-accent)", width: shown && cardWidth }}
      >
        {shown ? (
          <div key={shown.id} aria-hidden="true" className="scene-pop shrink-0 px-4" style={{ width: cardWidth }}>
            <p className="text-sm font-semibold" style={{ color: colors[group] }}>
              {shown.name}
            </p>
            <p className="mt-2 text-sm leading-snug">{shown.story[2]}</p>
          </div>
        ) : (
          <p className="flex flex-col items-center text-sm font-semibold text-(--color-accent)">
            <Database aria-hidden="true" className="h-5 w-5 md:mb-1 md:h-7 md:w-7" />
            <span className="max-md:sr-only">{text.core}</span>
          </p>
        )}
      </div>

      {groups.map(({ name, modules }, g) => (
        <div
          key={name}
          className="absolute"
          style={
            {
              "--group": colors[g],
              top: `${(PLACES[g].row / ROWS) * 100}%`,
              height: `${((modules.length + 1) / ROWS) * 100}%`,
              width: `${column * 100}%`,
              [PLACES[g].side]: 0,
            } as CSSProperties
          }
        >
          <ul aria-label={name} className="grid h-full grid-cols-[minmax(0,1fr)]" style={{ gridTemplateRows: `repeat(${modules.length + 1}, minmax(0, 1fr))` }}>
            <li aria-hidden="true" className="self-end pb-1 text-xs font-semibold text-(--group)">
              {name}
            </li>
            {modules.map(({ id, name: label }) => {
              const Icon = icons[id];
              const isFeatured = featured.includes(id);
              const saving = moduleSavings[id];
              return (
                <li key={id} className="flex items-center">
                  <button
                    type="button"
                    data-module={id}
                    onClick={() => onPick(id)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(id)}
                    onPointerLeave={() => setPointed(null)}
                    onFocus={() => setPointed(id)}
                    onBlur={() => setPointed(null)}
                    className={`flex w-full cursor-pointer items-center gap-1 rounded-lg border bg-(--color-surface) px-1.5 py-1 text-left text-xs leading-tight max-md:min-h-11 transition-[border-color,opacity] hover:border-(--group) md:gap-2.5 md:px-3 md:py-2 md:text-sm ${focusRing} ${
                      isFeatured ? "border-(--group) font-semibold" : "border-(--color-border)"
                    } ${shown && shown.id !== id ? "opacity-50" : ""}`}
                  >
                    <Icon size={16} aria-hidden="true" className="shrink-0 text-(--group)" />
                    <span className="flex min-w-0 flex-1 flex-col gap-x-2 md:flex-row md:items-center md:justify-between">
                      <span>{label}</span>
                      {saving && (
                        <span className="shrink-0 text-xs font-medium text-(--color-text-muted) tabular-nums">
                          <span className="xl:hidden">{shorterBy(saving.before, saving.after, lang)}</span>
                          <span className="max-xl:hidden">
                            {formatMinutes(saving.before, lang)} → <strong className="text-(--group)">{formatMinutes(saving.after, lang)}</strong>
                          </span>
                        </span>
                      )}
                    </span>
                    {isFeatured && (
                      <>
                        <Star size={12} aria-hidden="true" className="shrink-0 max-md:hidden fill-(--color-warning) text-(--color-warning)" />
                        <span className="sr-only">({text.featured})</span>
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** The saving in one short word, for places without room for both times. Never rounded up to 100%. */
function shorterBy(before: number, after: number, lang: Language) {
  if (!after) return formatMinutes(after, lang);
  return (Math.ceil((after / before - 1) * 100) / 100).toLocaleString(lang === "tr" ? "tr-TR" : "en-US", { style: "percent" });
}
