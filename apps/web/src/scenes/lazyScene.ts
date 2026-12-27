import { lazy, type ComponentType } from "react";

// Scenes are decorative: if their chunk can't load (offline, or an old tab after a deploy), show
// nothing instead of letting the rejected import take the whole page down.
export function lazyScene<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  return lazy(() => load().catch(() => ({ default: (() => null) as ComponentType<P> })));
}
