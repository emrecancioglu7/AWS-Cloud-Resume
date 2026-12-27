import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useContent } from "../data/useContent";
import { focusRing } from "../styles/focusRing";

/** Copies `value` and says so. `isCompact` shows the icon only; its words stay for screen readers. */
export function CopyButton({ value, isCompact = false }: { value: string; isCompact?: boolean }) {
  const { copy, copied } = useContent().ui.contact;
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const id = setTimeout(() => setIsCopied(false), 2500);
    return () => clearTimeout(id);
  }, [isCopied]);

  const label = isCopied ? copied : copy;
  return (
    <button
      type="button"
      title={isCompact ? label : undefined}
      onClick={() => navigator.clipboard?.writeText(value).then(() => setIsCopied(true), () => {})}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded font-medium text-(--color-accent) ${isCompact ? "touch-target p-1 hover:bg-(--color-accent-soft) max-md:min-h-11 max-md:min-w-11 max-md:justify-center" : "min-h-11 px-2 text-sm hover:underline"} ${focusRing}`}
    >
      {isCopied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      <span aria-live="polite" className={isCompact ? "sr-only" : undefined}>
        {label}
      </span>
    </button>
  );
}
