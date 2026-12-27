import { Group, Vector3 } from "three";
import { box, cylinder, moving, pipe, put, ring, smooth, type Materials } from "./parts";
import type { Material } from "three";

const SHOULDER = { x: 0.32, y: 1.35 };
const LOWER = 1.75;
const UPPER = 1.7;
const TOOL = 0.75; // wrist to tool tip, always pointing down

/** Where the tool tip should be, seen from the robot's base. */
export type Target = { yaw: number; reach: number; height: number };

// A six-axis arm. `aim` solves the joint angles for a tool position, so the arm moves the way a
// real one does instead of just waving.
export function createRobot(m: Materials, paint: Material, buildTool: (tool: Group) => void) {
  const group = new Group();
  cylinder(group, m.dark, [0.72, 0.82], 0.16, [0, 0.08, 0]);
  for (let i = 0; i < 8; i++) cylinder(group, m.steel, 0.045, 0.06, [Math.cos((i * Math.PI) / 4) * 0.7, 0.18, Math.sin((i * Math.PI) / 4) * 0.7], "y", 6);
  cylinder(group, paint, [0.5, 0.62], 0.55, [0, 0.42, 0]);
  cylinder(group, m.dark, 0.52, 0.08, [0, 0.73, 0]);

  const turret = put(group, moving(new Group()));
  cylinder(turret, paint, [0.44, 0.54], 0.36, [0, 0.94, 0]);
  box(turret, paint, [0.62, 0.72, 0.52], [SHOULDER.x - 0.08, SHOULDER.y - 0.08, 0], undefined, 0.14);
  cylinder(turret, m.dark, 0.24, 0.5, [-0.34, 1.32, 0], "y"); // axis 1 motor
  cylinder(turret, m.dark, 0.34, 0.92, [SHOULDER.x, SHOULDER.y, 0], "z");

  const shoulder = put(turret, moving(new Group()), [SHOULDER.x, SHOULDER.y, 0]);
  for (const z of [-0.33, 0.33]) {
    cylinder(shoulder, paint, 0.36, 0.14, [0, 0, z], "z");
    box(shoulder, paint, [0.44, LOWER, 0.13], [0, LOWER / 2, z], undefined, 0.06);
    cylinder(shoulder, paint, 0.29, 0.14, [0, LOWER, z], "z");
    cylinder(shoulder, m.steel, 0.16, 0.17, [0, 0, z], "z");
  }
  box(shoulder, paint, [0.3, LOWER - 0.9, 0.6], [-0.03, LOWER / 2, 0], undefined, 0.08);
  pipe(shoulder, m.rubber, [[-0.3, -0.1, 0.1], [-0.36, 0.7, 0.1], [-0.36, 1.35, 0.1], [-0.12, LOWER + 0.05, 0.1]], 0.055, 0.4);

  const elbow = put(shoulder, moving(new Group()), [0, LOWER, 0]);
  cylinder(elbow, m.dark, 0.25, 0.8, [0, 0, 0], "z");
  box(elbow, paint, [0.5, 0.62, 0.48], [0, 0.02, 0], undefined, 0.14);
  cylinder(elbow, m.dark, 0.13, 0.34, [-0.12, -0.42, 0.1]);
  cylinder(elbow, m.dark, 0.13, 0.34, [0.12, -0.42, -0.1]);
  cylinder(elbow, paint, [0.15, 0.23], UPPER - 0.45, [0, (UPPER - 0.1) / 2, 0]);
  cylinder(elbow, m.dark, 0.17, 0.08, [0, UPPER - 0.3, 0]);
  box(elbow, paint, [0.26, 0.4, 0.34], [0, UPPER - 0.1, 0], undefined, 0.08);
  cylinder(elbow, m.dark, 0.13, 0.42, [0, UPPER, 0], "z");

  const wrist = put(elbow, moving(new Group()), [0, UPPER, 0]);
  cylinder(wrist, paint, 0.14, 0.22, [0, 0.14, 0]);
  ring(wrist, m.steel, 0.12, 0.03, [0, 0.26, 0], [Math.PI / 2, 0, 0]);
  const tool = put(wrist, new Group());
  buildTool(tool);

  const aim = ({ yaw, reach, height }: Target) => {
    const dx = reach - SHOULDER.x;
    const dy = height + TOOL - SHOULDER.y;
    const distance = Math.min(Math.hypot(dx, dy), LOWER + UPPER - 0.01);
    const toWrist = Math.atan2(dx, dy); // lean from vertical
    const atShoulder = Math.acos((LOWER ** 2 + distance ** 2 - UPPER ** 2) / (2 * LOWER * distance));
    const atElbow = Math.acos((LOWER ** 2 + UPPER ** 2 - distance ** 2) / (2 * LOWER * UPPER));
    const lean = toWrist - atShoulder;
    const bend = Math.PI - atElbow;
    turret.rotation.y = yaw;
    shoulder.rotation.z = -lean;
    elbow.rotation.z = -bend;
    wrist.rotation.z = -(Math.PI - lean - bend);
  };
  return { group, aim };
}

/** Position of the tool tip in the robot's space. */
export const tipOf = ({ yaw, reach, height }: Target) => new Vector3(Math.cos(yaw) * reach, height, -Math.sin(yaw) * reach);

/** Moves through timed stops, easing in and out of each one. Times are 0–1 of the cycle. */
export function follow(stops: (Target & { at: number })[], phase: number): Target {
  const next = stops.findIndex((stop) => stop.at > phase);
  const b = stops[next === -1 ? 0 : next];
  const a = stops[(next === -1 ? stops.length : next) - 1] ?? stops[stops.length - 1];
  const start = a.at;
  const end = next === -1 ? 1 + b.at : b.at;
  const t = smooth((phase - start) / (end - start || 1));
  return { yaw: a.yaw + (b.yaw - a.yaw) * t, reach: a.reach + (b.reach - a.reach) * t, height: a.height + (b.height - a.height) * t };
}

export const TOOL_LENGTH = TOOL;
