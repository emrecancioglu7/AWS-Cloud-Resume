import { useRef, type CSSProperties } from "react";
import { useInView } from "framer-motion";

// The photo in front of a soft light, with the fields of work slowly circling it, passing behind the head. The head reaches out
// of the circle a little. `lit` fields stand out while their card below is pointed at. The fields start half a step off the top, so none hides behind the head at rest. Stands still while pointed at, off-screen and with reduced motion.
export function Portrait({ name, fields, lit = [] }: { name: string; fields: readonly string[]; lit?: readonly number[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref);

  return (
    <div ref={ref} className="portrait relative size-82 shrink-0 max-[375px]:[zoom:0.8]" data-paused={!isInView}>
      <div aria-hidden="true" className="absolute inset-9 rounded-full border border-dashed border-(--color-accent)/35" />
      <div aria-hidden="true" className="absolute inset-16 rounded-full bg-radial-[at_50%_35%] from-(--color-accent)/45 to-(--color-accent)/10" />
      <ul className="contents">
        {fields.map((field, i) => (
          <li key={field} className="portrait-field" style={{ "--at": `${((i + 0.5) / fields.length) * 360}deg` } as CSSProperties}>
            <span
              className={`block rounded-full border px-2.5 py-1 text-xs whitespace-nowrap shadow-sm transition ${lit.includes(i) ? "scale-115 border-(--color-accent) bg-(--color-accent) font-semibold text-(--color-bg)" : `border-(--color-border) bg-(--color-surface) ${lit.length ? "opacity-45" : ""}`}`}
            >
              {field}
            </span>
          </li>
        ))}
      </ul>
      {/* 460 x 543 at 200 px wide: as wide as the circle and 36 px taller, rounded like it at the bottom */}
      <img
        src="/img/profile-cutout.webp"
        alt={name}
        width={460}
        height={543}
        loading="lazy"
        decoding="async"
        className="absolute bottom-16 left-16 h-[236px] w-[200px] rounded-b-full"
      />
    </div>
  );
}
