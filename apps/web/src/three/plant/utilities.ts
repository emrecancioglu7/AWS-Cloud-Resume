import { Group, Vector3 } from "three";
import { box, cylinder, moving, pipe, put, ring, smooth, vessel, type Machine, type Materials } from "./parts";

const HALF = Math.PI / 2;

/* Hydraulic press */
export function createPress(m: Materials): Machine {
  const group = new Group();
  box(group, m.dark, [3.6, 0.7, 2.4], [0, 0.35, 0]);
  for (const x of [-1.35, 1.35]) box(group, m.blue, [0.6, 3.6, 1.8], [x, 2.4, 0], undefined, 0.08);
  box(group, m.blue, [3.5, 0.95, 2], [0, 4.3, 0], undefined, 0.1);
  box(group, m.grey, [2, 0.3, 1.6], [0, 0.85, 0]);
  box(group, m.steel, [1.3, 0.2, 1.1], [0, 1.1, 0], undefined, 0.02);
  for (let i = 0; i < 7; i++) box(group, i % 2 ? m.rubber : m.yellow, [0.5, 0.2, 0.04], [-1.5 + i * 0.5, 0.55, 1.21], undefined, 0);
  // Light curtain, control box and oil lines
  for (const x of [-1, 1]) box(group, m.yellow, [0.1, 1.8, 0.1], [x, 1.9, 1.05], undefined, 0.02);
  box(group, m.white, [0.6, 0.9, 0.3], [2.1, 2, 0.8]);
  cylinder(group, m.lampGreen, 0.05, 0.04, [2, 2.2, 0.97], "z", 12);
  cylinder(group, m.lampRed, 0.07, 0.05, [2.2, 1.85, 0.97], "z", 12);
  for (const x of [-0.5, 0.5]) pipe(group, m.rubber, [[x, 4.8, -0.2], [x, 5.2, -0.2], [x * 2.6, 5.2, -0.8], [x * 2.6, 4.6, -0.8]], 0.05, 0.2);
  const ram = put(group, moving(new Group()), [0, 2.9, 0]);
  box(ram, m.grey, [1.9, 0.4, 1.5], [0, 0, 0]);
  box(ram, m.steel, [1.2, 0.3, 1], [0, -0.33, 0], undefined, 0.02);
  for (const x of [-0.5, 0.5]) cylinder(ram, m.chrome, 0.16, 1.5, [x, 0.9, 0]);
  return {
    group,
    tagAt: new Vector3(0, 6, 0),
    update(t) {
      const phase = (t % 4.5) / 4.5;
      ram.position.y = 3.1 - (smooth(phase / 0.35) - smooth((phase - 0.5) / 0.3)) * 1.38;
    },
  };
}

/* Industrial furnace with a glowing mouth */
export function createFurnace(m: Materials): Machine {
  const group = new Group();
  for (const x of [-1.4, 1.4]) for (const z of [-0.8, 0.8]) box(group, m.dark, [0.25, 0.6, 0.25], [x, 0.3, z]);
  box(group, m.grey, [3.6, 2.6, 2.3], [0, 1.9, 0], undefined, 0.1);
  for (const x of [-1.2, -0.4, 0.4, 1.2]) box(group, m.dark, [0.1, 2.64, 2.36], [x, 1.9, 0], undefined, 0.02);
  // Mouth, half-open door and roller table with a glowing billet
  box(group, m.dark, [1.7, 1.3, 0.12], [0, 1.6, 1.18], undefined, 0.02);
  const fire = m.lampFire;
  box(group, fire, [1.4, 0.9, 0.06], [0, 1.45, 1.23], undefined, 0);
  box(group, m.steel, [1.6, 0.7, 0.14], [0, 2.4, 1.3]);
  for (let i = 0; i < 5; i++) cylinder(group, m.steel, 0.09, 1.3, [0, 0.85, 1.5 + i * 0.3], "x", 14);
  for (const x of [-0.7, 0.7]) box(group, m.dark, [0.1, 0.85, 1.6], [x, 0.43, 2.1]);
  const billet = put(group, moving(new Group()), [0, 1.08, 1.6]);
  box(billet, fire, [0.6, 0.26, 0.6]);
  // Burners fed by a gas line, and the stack
  pipe(group, m.yellow, [[-2.3, 0.1, 0.6], [-2.3, 1.7, 0.6], [-2.3, 1.7, -0.9]], 0.07);
  for (const z of [0.4, -0.5]) cylinder(group, m.lampRed, 0.17, 0.5, [-2.05, 1.7, z], "x", 20);
  cylinder(group, m.steel, 0.32, 1.7, [0.9, 4, -0.5]);
  ring(group, m.dark, 0.33, 0.04, [0.9, 4.75, -0.5], [HALF, 0, 0]);
  return {
    group,
    tagAt: new Vector3(-0.2, 5.4, 0),
    update(t) {
      fire.emissiveIntensity = 2 + Math.sin(t * 5) * 0.25 + Math.sin(t * 13) * 0.15;
      billet.position.z = 1.4 + smooth(((t % 7) / 7) * 1.6) * 1.2;
    },
  };
}

/* Cooling tower with a fan on top */
export function createCoolingTower(m: Materials): Machine {
  const group = new Group();
  box(group, m.dark, [3.6, 0.6, 3], [0, 0.4, 0]);
  box(group, m.white, [3.4, 2.9, 2.8], [0, 2.15, 0], undefined, 0.06);
  for (let i = 0; i < 9; i++) for (const z of [1.43, -1.43]) box(group, m.grey, [2.9, 0.12, 0.14], [0, 1 + i * 0.24, z], [z > 0 ? 0.6 : -0.6, 0, 0], 0);
  cylinder(group, m.grey, [1.2, 1.35], 0.8, [0, 3.95, 0], "y", 40);
  cylinder(group, m.dark, 1.12, 0.02, [0, 4.33, 0], "y", 40);
  ring(group, m.steel, 1.2, 0.05, [0, 4.36, 0], [HALF, 0, 0]);
  const fan = put(group, moving(new Group()), [0, 4.4, 0]);
  cylinder(fan, m.steel, 0.2, 0.14);
  for (let i = 0; i < 5; i++) {
    const blade = put(fan, new Group(), [0, 0, 0], [0, (i * Math.PI * 2) / 5, 0]);
    box(blade, m.lampBlue, [0.92, 0.03, 0.3], [0.6, 0, 0], [0.4, 0, 0], 0);
  }
  pipe(group, m.blue, [[1.7, 3, 0.5], [2.4, 3, 0.5], [2.4, 0.15, 0.5], [2.4, 0.15, 2]], 0.13);
  pipe(group, m.blue, [[1.7, 0.5, -0.5], [2.8, 0.5, -0.5], [2.8, 0.15, 2]], 0.13);
  return {
    group,
    tagAt: new Vector3(0, 5.8, 0),
    update(t) {
      fan.rotation.y = t * 6;
    },
  };
}

/* Two storage silos with a level bar each */
export function createSilos(m: Materials): Machine {
  const group = new Group();
  const levels = [-1.05, 1.05].map((x, i) => {
    vessel(group, i ? m.white : m.steel, 0.92, 2.9, [x, 3, 0]);
    cylinder(group, m.grey, [0.9, 0.2], 0.9, [x, 1.1, 0]);
    for (const a of [0.8, 2.4, 3.9, 5.5]) cylinder(group, m.dark, 0.06, 1.6, [x + Math.cos(a) * 0.85, 0.8, Math.sin(a) * 0.85], "y", 10);
    for (const y of [1.8, 2.9, 4]) ring(group, m.grey, 0.93, 0.03, [x, y, 0], [HALF, 0, 0]);
    box(group, m.dark, [0.26, 2.2, 0.08], [x, 3, 0.92], undefined, 0.02);
    const level = put(group, moving(new Group()), [x, 2, 0.97]);
    box(level, i ? m.lampBlue : m.lampGreen, [0.14, 1, 0.03], [0, 0.5, 0], undefined, 0);
    return level;
  });
  // Filling line over the top and walkway
  pipe(group, m.steel, [[-2.4, 0.1, -0.4], [-2.4, 5, -0.4], [1.05, 5, 0], [1.05, 4.6, 0]], 0.09);
  box(group, m.yellow, [2.3, 0.05, 0.4], [0, 4.62, -0.9], undefined, 0);
  return {
    group,
    tagAt: new Vector3(0, 6, 0),
    update(t) {
      levels[0].scale.y = 1.3 + Math.sin(t * 0.35) * 0.45;
      levels[1].scale.y = 1.1 - Math.sin(t * 0.35) * 0.45;
    },
  };
}
