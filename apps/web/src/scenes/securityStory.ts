// What the visitor can try on the network drawing. Each scenario is a list of phases; the number is the
// measure (index in ui.security.items) at work in that phase. The texts of the phases are in
// ui.security.scenarios, same order and length: `events` with the measures, `openEvents` on a flat network.
export const SCENARIOS = [
  { id: "data", measures: [0, 1, 2], openPhases: 2 },
  { id: "attack", measures: [3, 3], openPhases: 3 },
  { id: "virus", measures: [0, 0, 4], openPhases: 3 },
] as const;

export type ScenarioId = (typeof SCENARIOS)[number]["id"];

/** The network is built up in this order when the section comes into view: flat, cells, operations, DMZ, firewalls */
export const BUILT = 4;
/** The stage after that: the scenarios run */
export const RUNNING = BUILT + 1;

export const phaseCount = (scenario: number, isSecured: boolean) => (isSecured ? SCENARIOS[scenario].measures.length : SCENARIOS[scenario].openPhases);
/** The last phase stays longer, so that its outcome can be read */
export const phaseSeconds = (scenario: number, phase: number, isSecured: boolean) => (phase === phaseCount(scenario, isSecured) - 1 ? 4.5 : 2.8);

/** When trouble reaches each device on a flat network, in seconds; same order as `devices` in the scene texts */
export const SPREAD = [1.7, 1.4, 0.7, 0, 1.8, 2.2, 1.2, 2.5];

/** Devices affected so far, before the spreading of the current phase is counted in */
export function affectedAt(scenario: number, phase: number, isSecured: boolean) {
  const { id } = SCENARIOS[scenario];
  if (id === "data") return 0;
  if (!isSecured && phase > 1) return SPREAD.length;
  return id === "virus" ? 1 : 0;
}
export const isSpreading = (scenario: number, phase: number, isSecured: boolean) => !isSecured && phase === 1 && SCENARIOS[scenario].id !== "data";

const BUILDING = 0.36; // part of the scroll way that builds the network; the scenarios share the rest
const TOTAL = SCENARIOS.reduce((sum, { measures }) => sum + measures.length, 0);
/** Where each scenario begins on the scroll way; a longer one gets more of it */
const STARTS = SCENARIOS.map((_, i) => BUILDING + ((1 - BUILDING) * SCENARIOS.slice(0, i).reduce((sum, { measures }) => sum + measures.length, 0)) / TOTAL);

/** The story at a scroll position (0 to 1). `fill` is how much of the current phase is over. */
export function storyAt(progress: number, isSecured: boolean) {
  if (progress < BUILDING) return { stage: Math.max(0, Math.floor((progress / BUILDING) * RUNNING)), scenario: 0, phase: 0, fill: 0 };
  const scenario = STARTS.findLastIndex((start) => progress >= start);
  const start = STARTS[scenario];
  const at = Math.min((progress - start) / ((STARTS[scenario + 1] ?? 1) - start), 0.9999) * phaseCount(scenario, isSecured);
  return { stage: RUNNING, scenario, phase: Math.floor(at), fill: at % 1 };
}
/** Just inside the first phase of a scenario */
export const startOf = (scenario: number) => STARTS[scenario] + 0.02;
