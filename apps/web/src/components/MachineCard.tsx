import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowRight, X } from "lucide-react";
import { motion } from "framer-motion";
import { useContent } from "../data/useContent";
import type { ModuleId } from "../scenes/platform/text";
import { focusRing } from "../styles/focusRing";

export const SHOW_MODULE = "show-module";

/** What the clicked machine of the hero stands for, with the way to the module built for it. */
export function MachineCard({ index, style, onClose }: { index: number; style: CSSProperties; onClose: () => void }) {
  const { ui } = useContent();
  const closeRef = useRef<HTMLButtonElement>(null);
  const { sector, name, text, module } = ui.hero.machines[index];
  const moduleName = ui.platform.groups.flatMap((group) => [...group.modules]).find(({ id }) => id === module)?.name;

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, onClose]);

  return (
    <motion.div
      role="dialog"
      aria-label={name}
      style={style}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-x-4 bottom-4 z-20 rounded-2xl border border-(--color-border) bg-(--color-surface) p-5 text-left shadow-xl sm:absolute sm:inset-x-auto sm:top-(--card-y) sm:bottom-auto sm:left-(--card-x) sm:w-80"
    >
      <button ref={closeRef} type="button" aria-label={ui.hero.close} onClick={onClose} className={`absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-(--color-text-muted) hover:text-(--color-accent) ${focusRing}`}>
        <X size={16} />
      </button>
      <p className="pr-10 text-sm text-(--color-accent)">{sector}</p>
      <h2 className="mb-2 pr-10 font-heading text-xl font-semibold">{name}</h2>
      <p className="mb-4 text-sm leading-relaxed text-(--color-text-muted)">{text}</p>
      <a
        href="#platform"
        onClick={() => {
          window.dispatchEvent(new CustomEvent<ModuleId>(SHOW_MODULE, { detail: module }));
          onClose();
        }}
        className={`inline-flex items-center gap-1.5 rounded text-sm font-medium text-(--color-accent) hover:underline ${focusRing}`}
      >
        {ui.hero.seeModule}: {moduleName} <ArrowRight size={15} aria-hidden="true" />
      </a>
    </motion.div>
  );
}
