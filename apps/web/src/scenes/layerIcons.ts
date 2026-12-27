import { BellRing, Bot, Cpu, Gauge, Hand, Network, QrCode, ShieldCheck, SlidersHorizontal, TrendingUp, Users, Zap } from "lucide-react";

// One icon per bullet of `ui.layers.items[].points`; the same one marks the matching part of the picture.
export const layerIcons = [
  [Cpu, SlidersHorizontal, Gauge],
  [Network, QrCode, ShieldCheck],
  [TrendingUp, Zap, Bot],
  [Hand, BellRing, Users],
] as const;

/** The phases along the scrollbar: 0-3 are the layers, then the decision goes back to the field, then everything lights up together. */
export const RETURN = 4;
export const FINALE = 5;
const PHASES = FINALE + 1;

/** Scroll progress (0 to 1) -> phase, and the middle of a phase -> scroll progress */
export const phaseAt = (progress: number) => Math.min(Math.max(Math.floor(progress * PHASES), 0), FINALE);
export const middleOf = (phase: number) => (phase + 0.5) / PHASES;
/** How far a tab's bar is filled; the top tab covers its own phase, the return and half the finale, so it is full before the card lets go */
export function tabFill(tab: number, progress: number) {
  const fill = (progress * PHASES - tab) / (tab === 3 ? 2.5 : 1);
  return Math.min(Math.max(fill, 0), 1);
}
