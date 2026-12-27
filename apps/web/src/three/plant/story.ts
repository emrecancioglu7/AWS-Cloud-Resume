// Small stories that take turns, all on one clock:
// quality - at the process skid the mixture drifts out of its control limits; the AI finds the dosing valve
//           that is off and the approved correction goes straight to the machine.
// repair  - the compressor vibrates, the AI finds the cause, an operator (or the visitor) approves the work
//           order and a technician goes and fixes it.
// safety  - someone steps into the welding robot's zone; the robot stops at once, without asking anyone.
// trace   - a gate catches a faulty pallet; the machines it came through light up backwards to the culprit.
// outage  - the line to the data centre and the cloud breaks; the plant carries on, the edge keeps the data
//           and sends it all when the line is back.
// cyber   - an unknown device tries to get in; the edge keeps it out while production goes on.
// twin    - a better setting is first tried on the CNC's digital twin and, once approved, on the machine.
// The clock waits where a story depends on something (HOLDS). Plain numbers and texts, no three.js.
type Text = { en: string; tr: string };
export type Alert = { icon: "!" | "AI" | "✓" | "…"; color: string; text: Text };
export const storyNames = ["quality", "repair", "safety", "trace", "outage", "cyber", "twin"] as const;
export type StoryName = (typeof storyNames)[number];
type PhaseName = "calm" | "alarm" | "analysis" | "waiting" | "approval" | "action" | "solved";
// The news itself travels: the alarm to the AI, the AI's advice to the operators, their decision back to the
// machine; the search from machine to machine; and everything the edge had kept
export type Signal = "report" | "advice" | "decision" | "trail" | "backlog" | "attack";
/** `alerts` by machine, in the order the machines are built in FactoryScene */
export type Phase = { story: StoryName; name: PhaseName; from: number; alerts: Partial<Record<number, Alert>> };

const [SKID, CNC, ROBOT, COMPRESSOR, HANDLING] = [0, 1, 2, 3, 5];
/** The machines a faulty pallet came through, latest first */
export const TRAIL = [HANDLING, COMPRESSOR, CNC];

const alert = (icon: Alert["icon"], color: "danger" | "warning" | "info" | "accent", en: string, tr: string): Alert => ({ icon, color: `--color-${color}`, text: { en, tr } });
const awaiting = alert("…", "warning", "Awaiting approval", "Onay bekliyor");
const clean = alert("✓", "accent", "Step verified", "Adım uygun");

type Story = {
  length: number;
  /** Where the story starts when a visitor picks it: just before something happens */
  cue: number;
  /** Where the clock stands still until the scene lets it go on */
  holds: number[];
  phases: [from: number, name: PhaseName, alerts?: Phase["alerts"]][];
  trips: [signal: Signal, from: number, to: number][];
};
const stories: Record<StoryName, Story> = {
  quality: {
    length: 33,
    cue: 3,
    holds: [15.3],
    phases: [
      [0, "calm"],
      [4, "alarm", { [SKID]: alert("!", "danger", "Quality deviation", "Kalite sapması") }],
      [9, "analysis", { [SKID]: alert("AI", "info", "Valve drift", "Vana sapması") }],
      [14, "waiting", { [SKID]: awaiting }],
      [15.4, "approval", { [SKID]: alert("✓", "info", "Correction approved", "Düzeltme onaylandı") }],
      [20, "action", { [SKID]: alert("…", "warning", "Adjusting", "Ayar düzeltiliyor") }],
      [26, "solved", { [SKID]: alert("✓", "accent", "Quality restored", "Kalite normale döndü") }],
    ],
    trips: [["report", 4.2, 9], ["advice", 10.8, 14], ["decision", 15.8, 20]],
  },
  repair: {
    length: 41,
    cue: 3,
    holds: [15.3],
    phases: [
      [0, "calm"],
      [4, "alarm", { [COMPRESSOR]: alert("!", "danger", "High vibration", "Yüksek titreşim") }],
      [9, "analysis", { [COMPRESSOR]: alert("AI", "info", "Bearing wear", "Rulman aşınması") }],
      [14, "waiting", { [COMPRESSOR]: awaiting }],
      [15.4, "approval", { [COMPRESSOR]: alert("✓", "info", "Work order approved", "İş emri onaylandı") }],
      [20, "action", { [COMPRESSOR]: alert("…", "warning", "Under maintenance", "Bakım yapılıyor") }],
      [34, "solved", { [COMPRESSOR]: alert("✓", "accent", "Maintenance done", "Bakım tamamlandı") }],
    ],
    trips: [["report", 4.2, 9], ["advice", 10.8, 14], ["decision", 15.8, 20]],
  },
  safety: {
    length: 19,
    cue: 0,
    holds: [4.4, 12.4], // until someone is in the zone; until they have left it
    phases: [
      [0, "calm"],
      [4.5, "alarm", { [ROBOT]: alert("!", "danger", "Person detected", "Alanda personel") }],
      [7, "action", { [ROBOT]: alert("…", "warning", "Robot stopped", "Robot durdu") }],
      [12.5, "solved", { [ROBOT]: alert("✓", "accent", "Area clear, running", "Alan güvenli") }],
    ],
    trips: [["report", 7, 12]], // only for the record: the robot has long stopped
  },
  trace: {
    length: 24,
    cue: 0,
    holds: [1.4], // until a gate has read a pallet
    phases: [
      [0, "calm"],
      [1.5, "alarm", { [HANDLING]: alert("!", "danger", "Nonconforming", "Uygunsuz palet") }],
      [5, "analysis", { [HANDLING]: clean }],
      [7.5, "analysis", { [HANDLING]: clean, [COMPRESSOR]: clean }],
      [10, "analysis", { [HANDLING]: clean, [COMPRESSOR]: clean, [CNC]: alert("!", "danger", "Root cause found", "Kök neden bulundu") }],
      [13, "action", { [CNC]: alert("…", "warning", "Isolating the batch", "Parti ayrılıyor") }],
      [18, "solved", { [CNC]: alert("✓", "accent", "Issue resolved", "Sorun giderildi") }],
    ],
    trips: [["trail", 5, 10]],
  },
  outage: {
    length: 28,
    cue: 2,
    holds: [],
    phases: [[0, "calm"], [3, "alarm"], [7, "action"], [16.5, "solved"]],
    trips: [["backlog", 17, 22]],
  },
  cyber: {
    length: 20,
    cue: 0.5,
    holds: [],
    phases: [[0, "calm"], [2.5, "alarm"], [5.5, "action"], [14, "solved"]],
    trips: [["attack", 3, 5.5], ["attack", 7, 9], ["report", 9.8, 13.8]],
  },
  twin: {
    length: 28,
    cue: 1,
    holds: [12.3],
    phases: [
      [0, "calm"],
      [2, "analysis", { [CNC]: alert("AI", "info", "Creating the twin", "İkiz oluşturuluyor") }],
      [5, "analysis", { [CNC]: alert("AI", "info", "Testing on the twin", "İkizde testte") }],
      [11, "waiting", { [CNC]: awaiting }],
      [12.4, "approval", { [CNC]: alert("✓", "info", "Setting approved", "Ayar onaylandı") }],
      [17, "action", { [CNC]: alert("…", "warning", "Applying the setting", "Ayar uygulanıyor") }],
      [21, "solved", { [CNC]: alert("✓", "accent", "8% faster", "%8 daha hızlı") }],
    ],
    trips: [["advice", 7.8, 11], ["decision", 12.8, 17]],
  },
};

const starts = {} as Record<StoryName, number>;
let end = 0;
for (const name of storyNames) {
  starts[name] = end;
  end += stories[name].length;
}
/** Length of all stories together, without the waiting */
export const LOOP_S = end;
export const phases: Phase[] = storyNames.flatMap((story) => stories[story].phases.map(([from, name, alerts = {}]) => ({ story, name, from: starts[story] + from, alerts })));
const holds = storyNames.flatMap((story) => stories[story].holds.map((hold) => starts[story] + hold));

/** The story being told and the second it is in */
export function storyAt(clock: number) {
  const t = clock % LOOP_S;
  const story = storyNames.findLast((name) => t >= starts[name])!;
  return { story, t: t - starts[story] };
}
/** The clock for a visitor who picks a story */
export const cueOf = (story: StoryName) => starts[story] + stories[story].cue;

/** After this long the operators at the desk approve by themselves. */
export const PATIENCE_S = 12;
export function advance(clock: number, step: number, mayGoOn: boolean) {
  const t = clock % LOOP_S;
  return !mayGoOn && holds.some((hold) => t < hold && t + step >= hold) ? clock : clock + step;
}

export const phaseAt = (clock: number) => phases.findLast(({ from }) => clock % LOOP_S >= from)!;

/** How long the tail needs to arrive after the head, as a share of the way */
export const TAIL = 0.3;
/** The signal under way and how far it is: 1 is the head's arrival, 1 + TAIL that of its tail. */
export function signalAt(clock: number) {
  const { story, t } = storyAt(clock);
  for (const [signal, from, to] of stories[story].trips) {
    const along = (t - from) / (to - from);
    if (along >= 0 && along < 1 + TAIL) return { signal, along };
  }
  return null;
}

/* Statistical process control: one sample of the mixture after the other. Values are in standard deviations
   from the target; the control limits lie at -3 and 3. */
export const SPC_LIMIT = 3;
const SPC_STEP_S = 0.55;
const ramp = (t: number, from: number, length: number) => Math.min(Math.max((t - from) / length, 0), 1);
const driftAt = (t: number) => 3.3 * ramp(t, -5, 9) + 0.9 * ramp(t, 4, 5) - 4.2 * ramp(t, 20, 3.5);
/** The latest `count` measurements, and the capability index Cpk that sums them up. */
export function measurementsAt(clock: number, count: number) {
  const now = clock % LOOP_S;
  const t = now > LOOP_S - 5 ? now - LOOP_S : now; // the drift begins quietly, just before its story
  const latest = Math.floor(t / SPC_STEP_S);
  const values = Array.from({ length: count }, (_, i) => {
    const k = latest - count + 1 + i;
    return driftAt(k * SPC_STEP_S) + Math.sin(k * 1.7) * 0.55 + Math.sin(k * 0.61) * 0.45;
  });
  return { values, cpk: 1.67 - driftAt(t) * 0.2 };
}

/** Where the technician should be (see `rounds` in walk.ts): at the compressor for the repair, otherwise on a round. */
export function technicianGoal(clock: number, time: number) {
  const { story, t } = storyAt(clock);
  if (story !== "repair") return time % 22 < 11 ? 1 : 0;
  return t >= 15.6 && t < 35.5 ? 2 : 0;
}
/** Where the worker at the welding robot should be: 0 is their place, 2 inside the robot's zone. */
export function workerGoal(clock: number) {
  const { story, t } = storyAt(clock);
  return story === "safety" && t >= 0.3 && t < 10 ? 2 : 0;
}
/** Whether the line beyond the edge is down */
export function isOffline(clock: number) {
  const { story, t } = storyAt(clock);
  return story === "outage" && t >= 3 && t < 16.5;
}
/** What the two edge gateways have kept during the outage, in (made-up) records */
export const keptAt = (clock: number) => Math.max(Math.round((storyAt(clock).t - 3) * 38), 0);

/** The unknown device: whether it is there, whether the edge shields itself, and how bright the shield flashes */
export function intruderAt(clock: number) {
  const { story, t } = storyAt(clock);
  if (story !== "cyber") return { isThere: false, isShielded: false, flash: 0 };
  const hits = stories.cyber.trips.filter(([signal, , to]) => signal === "attack" && t >= to).map(([, , to]) => Math.exp(-(t - to) * 2.5));
  return { isThere: t >= 0.8 && t < 14, isShielded: t >= 5.2 && t < 16, flash: Math.max(0, ...hits) };
}
/** The digital twin: whether it floats beside its machine, and whether the setting has proved itself */
export function twinAt(clock: number) {
  const { story, t } = storyAt(clock);
  return { isOut: story === "twin" && t >= 2 && t < 17, isProven: story === "twin" && t >= 11 };
}
