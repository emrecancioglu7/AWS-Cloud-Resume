import { ChevronsDown } from "lucide-react";
import { useContent } from "../data/useContent";
import { focusRing } from "../styles/focusRing";

/** Under a pinned card (its height is SKIP_LINK in usePinnedScroll): straight to the next section, without scrolling through the story */
export function SkipSection({ to }: { to: string }) {
  const { ui } = useContent();
  return (
    <p className="flex h-8 items-end justify-center">
      <a href={`#${to}`} className={`touch-target inline-flex items-center gap-1.5 rounded text-sm text-(--color-text-muted) hover:text-(--color-accent) ${focusRing}`}>
        {ui.skipSection}
        <ChevronsDown size={15} aria-hidden="true" />
      </a>
    </p>
  );
}
