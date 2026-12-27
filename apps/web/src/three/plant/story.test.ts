import { describe, expect, it } from "vitest";
import { advance, cueOf, intruderAt, isOffline, LOOP_S, measurementsAt, phaseAt, phases, signalAt, SPC_LIMIT, storyAt, storyNames, technicianGoal, workerGoal, type StoryName } from "./story";
import { createWalk, isInZone, rounds } from "./walk";

const samples = Array.from({ length: LOOP_S * 20 }, (_, i) => i / 20);
const start = (story: StoryName, name: string) => samples.find((t) => phaseAt(t).story === story && phaseAt(t).name === name)!;

describe("the stories", () => {
  it("run through every phase in order, quality first, and start again", () => {
    const seen = [...samples, LOOP_S].map(phaseAt).filter((phase, i, all) => phase !== all[i - 1]);
    expect(seen).toEqual([...phases, phases[0]]);
    expect([...new Set(seen.map(({ story }) => story))]).toEqual([...storyNames]);
    expect(storyNames.slice(0, 2)).toEqual(["quality", "repair"]);
  });

  it("a picked story starts calm and gets going within a few seconds", () => {
    for (const story of storyNames) {
      expect(phaseAt(cueOf(story))).toMatchObject({ story, name: "calm" });
      expect(phaseAt(cueOf(story) + 5)).toMatchObject({ story });
      expect(phaseAt(cueOf(story) + 5).name).not.toBe("calm");
    }
  });

  it("the signals of the approval stories arrive exactly when the next phase begins", () => {
    for (const story of ["quality", "repair", "twin"]) {
      const arrivals = samples.filter((t) => storyAt(t).story === story && (signalAt(t)?.along ?? 0) < 1 && (signalAt(t + 0.05)?.along ?? 0) >= 1).map((t) => phaseAt(t + 0.051).name);
      expect(arrivals).toEqual(story === "twin" ? ["waiting", "action"] : ["analysis", "waiting", "action"]);
    }
  });

  it("wait for as long as it takes, and only where they should", () => {
    let clock = 0;
    const stops: string[] = [];
    for (const _ of [1, 2, 3, 4, 5, 6]) {
      for (let i = 0; i < 8000; i++) clock = advance(clock, 0.016, false);
      const { story, name } = phaseAt(clock);
      stops.push(`${story} ${name}`);
      expect(signalAt(clock)?.along ?? 1).toBeGreaterThanOrEqual(1);
      for (let i = 0; i < 20; i++) clock = advance(clock, 0.016, true);
    }
    expect(stops).toEqual(["quality waiting", "repair waiting", "safety calm", "safety action", "trace calm", "twin waiting"]);
  });

  it("the measurements leave their limits just as the quality alarm goes off, and come back", () => {
    const outside = (t: number) => measurementsAt(t, 24).values.slice(-4).some((value) => Math.abs(value) > SPC_LIMIT);
    expect(outside(LOOP_S - 8)).toBe(false);
    expect(outside(start("quality", "alarm") + 1)).toBe(true);
    expect(outside(start("quality", "waiting"))).toBe(true);
    expect(outside(start("quality", "solved"))).toBe(false);
    expect(measurementsAt(start("quality", "solved"), 24).cpk).toBeCloseTo(1.67);
  });

  it("the line is back before the kept data travels", () => {
    const backlog = samples.filter((t) => signalAt(t)?.signal === "backlog");
    expect(backlog.length).toBeGreaterThan(0);
    expect(backlog.some(isOffline)).toBe(false);
  });
});

describe("the edge's shield", () => {
  it("is up before the stranger's first try arrives and flashes when it does", () => {
    const hit = samples.find((t) => intruderAt(t).flash > 0)!;
    expect(intruderAt(hit - 0.1)).toMatchObject({ isThere: true, isShielded: true, flash: 0 });
    expect(phaseAt(hit)).toMatchObject({ story: "cyber", name: "action" });
  });
});

describe("the people who walk", () => {
  it("never jump or spin, whichever story is picked and whenever", () => {
    const [technician, worker] = [createWalk(rounds.technician), createWalk(rounds.worker)];
    let clock = 0;
    for (let i = 0; i < 20000; i++) {
      clock = i % 370 === 0 ? cueOf(storyNames[(i / 370) % storyNames.length]) : advance(clock, 0.05, true);
      for (const [walk, goal] of [[technician, technicianGoal(clock, i / 20)], [worker, workerGoal(clock)]] as const) {
        const before = { ...walk.at };
        walk.step(goal, 0.05);
        expect(Math.hypot(walk.at.x - before.x, walk.at.z - before.z)).toBeLessThan(0.06);
        expect(Math.abs(walk.at.turn - before.turn)).toBeLessThan(0.2);
      }
    }
  });

  it("the technician is at the compressor when it is solved", () => {
    const { at, step } = createWalk(rounds.technician);
    for (let clock = cueOf("repair"); clock < start("repair", "solved"); clock += 0.05) step(technicianGoal(clock, 0), 0.05);
    expect(at.x).toBeCloseTo(13.9);
    expect(at.z).toBeCloseTo(-5.5);
    expect(at.stride).toBeLessThan(0.01);
  });

  it("the worker steps into the robot's zone for the alarm and is out again when it runs on", () => {
    const { at, step } = createWalk(rounds.worker);
    const inside: number[] = [];
    for (let clock = cueOf("safety"); storyAt(clock).story === "safety"; clock += 0.05) {
      step(workerGoal(clock), 0.05);
      if (isInZone(at)) inside.push(clock);
    }
    expect(Math.abs(inside[0] - start("safety", "alarm"))).toBeLessThan(0.7);
    expect(inside[inside.length - 1]).toBeLessThan(start("safety", "solved"));
    expect(at).toMatchObject({ x: expect.closeTo(-0.2), z: expect.closeTo(2.6) });
  });
});
