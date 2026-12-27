import { Group, Mesh, MeshStandardMaterial, SphereGeometry } from "three";
import { box, cylinder, pipe, put, ring, type Materials } from "./parts";

// Models that only appear in the pictures of the sections below the hero (see sprites.ts).
/* Operator panel: cabinet with a touch screen, buttons and an emergency stop */
export function createPanel(m: Materials) {
  const group = new Group();
  box(group, m.dark, [2.7, 0.2, 1.2], [0, 0.1, 0]);
  box(group, m.white, [2.6, 3.5, 1.1], [0, 1.95, 0], undefined, 0.07);
  box(group, m.grey, [2.36, 3.2, 0.05], [0, 1.95, 0.55], undefined, 0.02);
  box(group, m.dark, [1.9, 1.15, 0.07], [0, 2.75, 0.59], undefined, 0.03);
  box(group, m.lampScreen, [1.72, 0.98, 0.02], [0, 2.75, 0.63], undefined, 0);
  [0.3, 0.52, 0.42, 0.7, 0.6].forEach((h, i) => box(group, i === 3 ? m.lampBlue : m.lampGreen, [0.13, h, 0.01], [-0.66 + i * 0.22, 2.36 + h / 2, 0.645], undefined, 0));
  for (let i = 0; i < 3; i++) box(group, m.lampWhite, [0.38, 0.05, 0.01], [0.55, 3.05 - i * 0.2, 0.645], undefined, 0);
  [m.lampGreen, m.lampBlue, m.lampWhite, m.yellow].forEach((lamp, i) => {
    cylinder(group, m.steel, 0.14, 0.05, [-0.78 + i * 0.4, 1.75, 0.59], "z", 20);
    cylinder(group, lamp, 0.1, 0.09, [-0.78 + i * 0.4, 1.75, 0.61], "z", 20);
  });
  cylinder(group, m.yellow, 0.23, 0.04, [0.88, 1.75, 0.59], "z", 24);
  cylinder(group, m.lampRed, 0.15, 0.14, [0.88, 1.75, 0.65], "z", 24);
  for (let i = 0; i < 6; i++) box(group, m.dark, [1.3, 0.05, 0.02], [0, 0.62 + i * 0.12, 0.58], undefined, 0);
  cylinder(group, m.chrome, 0.04, 0.5, [1.02, 1.2, 0.62], "y", 10);
  return group;
}

/* The meters of a plant on their pipes: electricity, water and gas, each with a radio module */
export function createMeters(m: Materials) {
  const group = new Group();
  box(group, m.dark, [5.4, 0.2, 1.5], [0, 0.1, 0]);
  for (const x of [-2.5, 2.5]) box(group, m.grey, [0.14, 3.3, 0.14], [x, 1.8, -0.45], undefined, 0.02);
  for (const y of [1, 3.2]) box(group, m.grey, [5.1, 0.14, 0.1], [0, y, -0.45], undefined, 0.02);
  // Electricity
  box(group, m.white, [1.35, 2.1, 0.7], [-1.7, 2.15, 0], undefined, 0.08);
  box(group, m.dark, [1.05, 0.62, 0.04], [-1.7, 2.7, 0.36], undefined, 0.02);
  for (let i = 0; i < 5; i++) box(group, m.lampGreen, [0.12, 0.3, 0.02], [-2.06 + i * 0.18, 2.7, 0.385], undefined, 0);
  for (let i = 0; i < 3; i++) cylinder(group, i ? m.yellow : m.lampRed, 0.08, 0.05, [-2 + i * 0.3, 1.9, 0.37], "z", 14);
  for (const x of [-2, -1.4]) pipe(group, m.rubber, [[x, 1.1, 0], [x, 0.2, 0]], 0.08);
  // Water and gas: round meters with a dial
  for (const [x, paint, tube] of [[0.15, m.blue, m.steel], [1.8, m.yellow, m.yellow]] as const) {
    pipe(group, tube, [[x - 0.85, 0.2, 0], [x - 0.85, 1.75, 0], [x + 0.85, 1.75, 0], [x + 0.85, 0.2, 0]], 0.13, 0.35);
    for (const dx of [-0.52, 0.52]) cylinder(group, m.steel, 0.24, 0.1, [x + dx, 1.75, 0], "x", 20);
    cylinder(group, paint, 0.48, 0.75, [x, 1.8, 0], "z", 36);
    cylinder(group, m.white, 0.4, 0.05, [x, 1.8, 0.39], "z", 36);
    ring(group, m.steel, 0.42, 0.04, [x, 1.8, 0.4]);
    box(group, m.lampRed, [0.05, 0.3, 0.02], [x + 0.07, 1.9, 0.43], [0, 0, -0.6], 0);
    for (let i = 0; i < 9; i++) box(group, m.dark, [0.03, 0.09, 0.01], [x + Math.sin(-2.2 + i * 0.55) * 0.32, 1.8 + Math.cos(-2.2 + i * 0.55) * 0.32, 0.42], [0, 0, 2.2 - i * 0.55], 0);
    box(group, m.dark, [0.5, 0.36, 0.4], [x, 2.45, 0], undefined, 0.05);
    cylinder(group, m.rubber, 0.035, 0.7, [x + 0.15, 2.95, 0], "y", 8);
    box(group, m.lampGreen, [0.12, 0.07, 0.02], [x - 0.1, 2.47, 0.21], undefined, 0);
  }
  return group;
}

/* Cardboard box with one QR label on top, like the parcels of the hero's handling cell */
export function createParcel(m: Materials, qr: MeshStandardMaterial) {
  const group = new Group();
  const size = 1.9;
  box(group, m.card, [size, size, size], [0, size / 2, 0], undefined, 0.03);
  for (const side of [0, Math.PI / 2]) {
    const face = put(group, new Group(), [0, 0, 0], [0, side, 0]);
    box(face, m.white, [0.62, 0.4, 0.01], [0.45, 0.45, size / 2 + 0.004], undefined, 0);
    for (let i = 0; i < 3; i++) box(face, m.dark, [[0.44, 0.3, 0.38][i], 0.05, 0.01], [0.42, 0.57 - i * 0.11, size / 2 + 0.01], undefined, 0);
  }
  box(group, m.white, [1.42, 0.012, 1.42], [0, size + 0.004, 0], undefined, 0);
  box(group, qr, [1.3, 0.012, 1.3], [0, size + 0.012, 0], undefined, 0);
  return group;
}

/* Roller conveyor; the products are drawn on top of it so that they can travel */
export function createConveyor(m: Materials, length: number) {
  const group = new Group();
  for (const z of [-0.95, 0.95]) box(group, m.blue, [length, 0.32, 0.12], [0, 0.95, z], undefined, 0.03);
  for (let x = -length / 2 + 0.3; x < length / 2; x += 0.42) cylinder(group, m.steel, 0.14, 1.8, [x, 1, 0], "z", 14);
  for (let i = 0; i <= 3; i++) for (const z of [-0.85, 0.85]) box(group, m.dark, [0.14, 0.9, 0.14], [-length / 2 + 0.4 + (i * (length - 0.8)) / 3, 0.45, z], undefined, 0);
  cylinder(group, m.grey, 0.26, 0.7, [length / 2 - 1.2, 0.6, 1.25], "x", 18);
  return group;
}

/** The reader arch over the conveyor, in two halves: products pass between them */
export function createReader(m: Materials) {
  const group = new Group();
  for (const z of [-1.35, 1.35]) box(group, m.white, [0.5, 3.5, 0.3], [0, 1.75, z], undefined, 0.05);
  box(group, m.white, [0.5, 0.4, 3], [0, 3.55, 0], undefined, 0.05);
  box(group, m.lampGreen, [0.08, 0.06, 2.5], [0.26, 3.52, 0], undefined, 0);
  box(group, m.dark, [0.4, 0.3, 0.5], [0, 3.22, 0]);
  box(group, m.lampGreen, [0.04, 1.6, 0.1], [0.26, 1.9, 1.35], undefined, 0);
  return group;
}

/* Server cabinets with their front doors open to the reader */
export function createRacks(m: Materials, count: number) {
  const group = new Group();
  box(group, m.dark, [count * 1.6 + 0.3, 0.2, 1.9], [0, 0.1, 0]);
  for (let k = 0; k < count; k++) {
    const rack = put(group, new Group(), [(k - (count - 1) / 2) * 1.6, 0.2, 0]);
    box(rack, m.dark, [1.5, 4.2, 1.6], [0, 2.1, 0], undefined, 0.05);
    box(rack, m.rubber, [1.28, 3.95, 0.04], [0, 2.1, 0.79], undefined, 0);
    for (let row = 0; row < 11; row++) {
      const y = 0.42 + row * 0.335;
      box(rack, m.grey, [1.2, 0.26, 0.04], [0, y, 0.82], undefined, 0.01);
      for (let i = 0; i < 5; i++) if ((row * 5 + i * 3 + k * 2) % 4) box(rack, (row + i + k) % 5 ? m.lampGreen : m.lampBlue, [0.07, 0.07, 0.02], [-0.5 + i * 0.13, y, 0.85], undefined, 0);
      for (let i = 0; i < 4; i++) box(rack, m.dark, [0.09, 0.14, 0.02], [0.2 + i * 0.12, y, 0.845], undefined, 0);
    }
    for (let i = 0; i < 4; i++) box(rack, m.grey, [1, 0.03, 0.1], [0, 4.22, -0.45 + i * 0.3], undefined, 0);
  }
  return group;
}

/** A large screen on a stand. What it shows is drawn over it, on the plane x/y at z = `SCREEN.z`. */
export const SCREEN = { width: 4.7, height: 2.9, bottom: 1.35, z: 0.13 };
export function createScreen(m: Materials) {
  const group = new Group();
  const middle = SCREEN.bottom + SCREEN.height / 2;
  box(group, m.dark, [2.4, 0.14, 1.3], [0, 0.07, 0], undefined, 0.05);
  for (const x of [-0.45, 0.45]) box(group, m.grey, [0.18, 2, 0.14], [x, 1.1, -0.12], undefined, 0.03);
  box(group, m.grey, [SCREEN.width + 0.24, SCREEN.height + 0.24, 0.2], [0, middle, 0], undefined, 0.07);
  box(group, new MeshStandardMaterial({ color: "#0d1f2a", roughness: 0.5, metalness: 0.1 }), [SCREEN.width, SCREEN.height, 0.02], [0, middle, 0.11], undefined, 0);
  return group;
}

/* An AI assistant as a small friendly robot */
export function createAgent(m: Materials) {
  const group = new Group();
  const ball = (material: Materials[keyof Materials], [x, y, z]: [number, number, number], [w, h, d]: [number, number, number]) =>
    put(group, new Mesh(new SphereGeometry(1, 36, 24), material), [x, y, z]).scale.set(w, h, d);
  box(group, m.white, [1.5, 1.2, 1.1], [0, 0.85, 0], undefined, 0.42);
  box(group, m.green, [0.5, 0.3, 0.06], [0, 0.95, 0.54], undefined, 0.02);
  for (const x of [-0.9, 0.9]) ball(m.white, [x, 0.9, 0.05], [0.2, 0.42, 0.24]);
  box(group, m.white, [2, 1.45, 1.4], [0, 2.3, 0], undefined, 0.5);
  box(group, m.rubber, [1.6, 0.95, 0.2], [0, 2.3, 0.66], undefined, 0.09);
  for (const x of [-0.36, 0.36]) ball(m.lampGreen, [x, 2.36, 0.76], [0.17, 0.2, 0.05]);
  for (const x of [-1.05, 1.05]) cylinder(group, m.green, 0.3, 0.16, [x, 2.3, 0], "x", 24);
  cylinder(group, m.grey, 0.05, 0.45, [0, 3.2, 0], "y", 10);
  ball(m.lampAmber, [0, 3.5, 0], [0.15, 0.15, 0.15]);
  return group;
}

/* Engineering workstation: a table with a computer, the device that gets infected in the security story */
export function createWorkstation(m: Materials) {
  const group = new Group();
  box(group, m.white, [3.4, 0.14, 1.7], [0, 1.5, 0], undefined, 0.04);
  for (const x of [-1.55, 1.55]) box(group, m.grey, [0.14, 1.45, 1.4], [x, 0.73, 0], undefined, 0.02);
  box(group, m.grey, [3, 0.7, 0.08], [0, 1.05, -0.65], undefined, 0.02);
  box(group, m.dark, [0.6, 1.15, 1.2], [1.1, 0.62, 0.1], undefined, 0.05);
  box(group, m.lampGreen, [0.08, 0.08, 0.02], [1.1, 1, 0.71], undefined, 0);
  box(group, m.dark, [0.9, 0.05, 0.5], [-0.3, 1.6, -0.25], undefined, 0.02);
  box(group, m.dark, [0.14, 0.7, 0.1], [-0.3, 1.9, -0.35], undefined, 0.02);
  box(group, m.dark, [2.1, 1.3, 0.12], [-0.3, 2.6, -0.25], undefined, 0.05);
  box(group, m.lampScreen, [1.94, 1.14, 0.02], [-0.3, 2.6, -0.18], undefined, 0);
  for (let i = 0; i < 4; i++) box(group, i === 1 ? m.lampBlue : m.lampGreen, [[1.1, 0.7, 1.3, 0.5][i], 0.07, 0.01], [-1.1 + [1.1, 0.7, 1.3, 0.5][i] / 2, 2.98 - i * 0.24, -0.165], undefined, 0);
  box(group, m.dark, [1.1, 0.05, 0.38], [-0.3, 1.6, 0.45], undefined, 0.02);
  box(group, m.dark, [0.18, 0.06, 0.26], [0.5, 1.6, 0.45], undefined, 0.02);
  return group;
}

/* Storage cabinet: the historian, with its rows of drives */
export function createStorage(m: Materials) {
  const group = new Group();
  box(group, m.dark, [2.3, 0.2, 1.9], [0, 0.1, 0]);
  box(group, m.white, [2.1, 3.7, 1.7], [0, 2.05, 0], undefined, 0.08);
  box(group, m.dark, [1.8, 3.3, 0.04], [0, 2.05, 0.85], undefined, 0.02);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 4; i++) {
      const [x, y] = [-0.63 + i * 0.42, 0.85 + row * 0.8];
      box(group, m.grey, [0.34, 0.66, 0.06], [x, y, 0.88], undefined, 0.02);
      box(group, (row + i * 2) % 5 ? m.lampBlue : m.lampGreen, [0.2, 0.06, 0.02], [x, y + 0.22, 0.92], undefined, 0);
    }
  }
  return group;
}

/** Firewall as a gate over the network lane, which runs along x. The sign on top is drawn by the scene. */
export function createFirewall(m: Materials) {
  const group = new Group();
  for (const z of [-1.6, 1.6]) {
    box(group, m.dark, [0.95, 0.2, 0.8], [0, 0.1, z]);
    box(group, m.dark, [0.7, 3.3, 0.55], [0, 1.75, z], undefined, 0.06);
    box(group, m.lampBlue, [0.03, 2.5, 0.1], [0.36, 1.8, z], undefined, 0);
    for (let i = 0; i < 4; i++) box(group, m.grey, [0.44, 0.05, 0.02], [0, 0.7 + i * 0.16, z + 0.28], undefined, 0);
  }
  box(group, m.dark, [0.8, 0.6, 3.9], [0, 3.6, 0], undefined, 0.08);
  box(group, m.lampBlue, [0.03, 0.08, 3.2], [0.41, 3.42, 0], undefined, 0);
  return group;
}

/** Electric motor that drives a pump through a coupling. `BEARING` is where its vibration sensor sits. */
export const BEARING = { x: 0.95, y: 2.05, z: 0 };
export function createMotor(m: Materials) {
  const group = new Group();
  const axis = 1.35;
  box(group, m.dark, [6.6, 0.3, 2.2], [0, 0.15, 0]);
  // Motor with cooling ribs, fan cover and terminal box
  cylinder(group, m.blue, 0.86, 2.5, [-1.35, axis, 0], "x", 40);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    box(group, m.blue, [2.3, 0.18, 0.07], [-1.35, axis + Math.sin(a) * 0.92, Math.cos(a) * 0.92], [-a, 0, 0].map((v, k) => (k ? v : v + Math.PI / 2)) as [number, number, number], 0);
  }
  for (const x of [-2.6, -0.1]) cylinder(group, m.grey, 0.98, 0.16, [x, axis, 0], "x", 40);
  cylinder(group, m.dark, [0.8, 0.92], 0.45, [-2.88, axis, 0], "x", 40);
  box(group, m.grey, [0.95, 0.5, 0.8], [-1.35, 2.5, 0], undefined, 0.07);
  cylinder(group, m.rubber, 0.09, 0.3, [-1.35, 2.55, 0.5], "z", 12);
  for (const x of [-2.1, -0.6]) box(group, m.dark, [0.5, 0.3, 1.9], [x, 0.42, 0]);
  // Shaft, coupling and the bearing with its sensor
  cylinder(group, m.chrome, 0.2, 2, [0.9, axis, 0], "x", 20);
  for (const x of [0.32, 0.5]) cylinder(group, m.orange, 0.42, 0.12, [x, axis, 0], "x", 28);
  box(group, m.steel, [0.5, 0.8, 0.9], [BEARING.x, 0.7, 0], undefined, 0.05);
  cylinder(group, m.steel, 0.5, 0.5, [BEARING.x, axis, 0], "x", 28);
  cylinder(group, m.white, 0.17, 0.3, [BEARING.x, 1.95, 0], "y", 18);
  cylinder(group, m.lampGreen, 0.1, 0.05, [BEARING.x, 2.12, 0], "y", 18);
  // Pump
  cylinder(group, m.green, 1, 0.75, [2.15, axis, 0], "x", 40);
  cylinder(group, m.grey, 0.7, 0.2, [1.7, axis, 0], "x", 30);
  cylinder(group, m.green, 0.42, 0.9, [2.15, 2.5, 0], "y", 28);
  cylinder(group, m.steel, 0.62, 0.14, [2.15, 2.98, 0], "y", 28);
  cylinder(group, m.green, 0.42, 0.5, [2.75, axis, 0], "x", 28);
  cylinder(group, m.steel, 0.62, 0.14, [3.04, axis, 0], "x", 28);
  box(group, m.dark, [0.9, 0.35, 1.3], [2.15, 0.45, 0]);
  return group;
}

/* Mill: a drum on two supports, fed through a hopper */
export function createMill(m: Materials) {
  const group = new Group();
  box(group, m.dark, [5, 0.3, 2.4], [0, 0.15, 0]);
  for (const x of [-1.75, 1.75]) box(group, m.grey, [0.5, 1.7, 1.5], [x, 1.1, 0]);
  cylinder(group, m.steel, 1.35, 2.7, [0, 2.1, 0], "x", 48);
  for (const x of [-1.3, 0, 1.3]) cylinder(group, m.blue, 1.43, 0.18, [x, 2.1, 0], "x", 48);
  cylinder(group, m.grey, 0.45, 4, [0, 2.1, 0], "x", 28);
  cylinder(group, m.orange, 1.05, 0.2, [1.6, 2.1, 0], "x", 40);
  cylinder(group, m.yellow, [0.75, 0.28], 1, [-2.1, 2.95, 0], "y", 4);
  cylinder(group, m.blue, 0.45, 1, [2.1, 0.9, 0.85], "x", 28);
  return group;
}

/* Dust extraction: a filter cabinet with its duct */
export function createExtractor(m: Materials) {
  const group = new Group();
  for (const x of [-0.8, 0.8]) for (const z of [-0.6, 0.6]) box(group, m.dark, [0.16, 1, 0.16], [x, 0.5, z]);
  box(group, m.white, [2, 2.2, 1.6], [0, 2, 0], undefined, 0.06);
  for (let i = 0; i < 6; i++) box(group, m.grey, [1.5, 0.08, 0.04], [0, 1.5 + i * 0.2, 0.81], undefined, 0);
  box(group, m.lampGreen, [0.3, 0.12, 0.03], [0.65, 2.85, 0.81], undefined, 0);
  cylinder(group, m.grey, [0.85, 0.2], 0.8, [0, 0.55, 0], "y", 4);
  cylinder(group, m.steel, 0.62, 0.4, [0, 3.3, 0], "y", 32);
  ring(group, m.dark, 0.6, 0.05, [0, 3.5, 0], [Math.PI / 2, 0, 0]);
  return group;
}

/* PET bottle, before and after filling */
export function createBottle(m: Materials, isFull: boolean) {
  const group = new Group();
  const plastic = new MeshStandardMaterial({ color: "#a9d8f0", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.42, depthWrite: false });
  if (isFull) {
    cylinder(group, m.blue, 0.46, 1.5, [0, 0.8, 0], "y", 28);
    cylinder(group, m.green, 0.17, 0.2, [0, 2.36, 0], "y", 20);
    cylinder(group, m.white, 0.535, 0.55, [0, 0.95, 0], "y", 28);
  }
  cylinder(group, plastic, 0.52, 1.6, [0, 0.82, 0], "y", 28);
  cylinder(group, plastic, [0.16, 0.52], 0.45, [0, 1.84, 0], "y", 28);
  cylinder(group, plastic, 0.15, 0.25, [0, 2.17, 0], "y", 20);
  return group;
}

/* Filling station over a conveyor that runs along x */
export function createFiller(m: Materials) {
  const group = new Group();
  for (const z of [-1.5, 1.5]) box(group, m.white, [2.2, 4.4, 0.4], [0, 2.2, z], undefined, 0.06);
  box(group, m.white, [2.4, 1.3, 3.5], [0, 4.9, 0], undefined, 0.1);
  box(group, m.green, [2.42, 0.14, 3.52], [0, 4.45, 0], undefined, 0.02);
  box(group, m.dark, [1.1, 0.8, 0.05], [-0.3, 5, 1.76], undefined, 0.02);
  box(group, m.lampScreen, [0.95, 0.65, 0.02], [-0.3, 5, 1.79], undefined, 0);
  for (let i = 0; i < 3; i++) box(group, m.lampGreen, [0.14, 0.15 + i * 0.14, 0.01], [-0.6 + i * 0.25, 4.8 + i * 0.07, 1.805], undefined, 0);
  for (const x of [-0.5, 0.5]) cylinder(group, m.steel, [0.16, 0.07], 0.5, [x, 4.05, 0], "y", 18);
  cylinder(group, m.steel, 0.75, 1.3, [0, 6.1, 0], "y", 36);
  return group;
}

/** Butterfly valve between two pieces of glass pipe; `opening` from 0 (closed) to 1 */
export const PIPE_AXIS = 2;
export function createValve(m: Materials, opening: number) {
  const group = new Group();
  const y = PIPE_AXIS;
  for (const side of [-1, 1]) {
    cylinder(group, m.steel, 0.95, 2.2, [side * 4.6, y, 0], "x", 40);
    for (const x of [3.45, 0.42]) ring(group, m.grey, 1.08, 0.15, [side * x, y, 0], [0, Math.PI / 2, 0]);
    cylinder(group, m.glass, 0.95, 2.9, [side * 1.95, y, 0], "x", 40);
    for (const z of [-0.6, 0.6]) box(group, m.dark, [0.25, 1.4, 0.2], [side * 4.4, 0.7, z]);
    box(group, m.dark, [0.8, 0.15, 1.9], [side * 4.4, 0.08, 0]);
  }
  ring(group, m.blue, 1.08, 0.24, [0, y, 0], [0, Math.PI / 2, 0]);
  const disc = put(group, new Group(), [0, y, 0], [0, opening * Math.PI * 0.46, 0]);
  cylinder(disc, m.orange, 0.86, 0.14, [0, 0, 0], "x", 40);
  // Stem, actuator with its position light and the antenna for remote reading
  cylinder(group, m.steel, 0.16, 1, [0, y + 1.6, 0], "y", 18);
  box(group, m.blue, [1.7, 0.95, 1.1], [0, y + 2.4, 0], undefined, 0.12);
  box(group, m.dark, [0.8, 0.45, 0.04], [0.1, y + 2.45, 0.56], undefined, 0.02);
  box(group, opening > 0.5 ? m.lampGreen : m.lampBlue, [0.6, 0.26, 0.02], [0.1, y + 2.45, 0.59], undefined, 0);
  cylinder(group, m.rubber, 0.05, 1, [0.6, y + 3.3, 0], "y", 10);
  return group;
}

/* A plant from outside: hall with a saw-tooth roof, office and chimney */
export function createPlant(m: Materials) {
  const group = new Group();
  box(group, m.grey, [6.4, 0.16, 4.4], [0, 0.08, 0]);
  box(group, m.white, [5.6, 2.2, 3.4], [0, 1.2, 0], undefined, 0.05);
  for (let i = 0; i < 3; i++) {
    const x = -1.86 + i * 1.86;
    box(group, m.blue, [2.05, 0.12, 3.4], [x, 2.72, 0], [0, 0, 0.45], 0.02);
    box(group, m.white, [0.1, 0.85, 3.3], [x + 0.88, 2.7, 0], undefined, 0);
    box(group, m.lampScreen, [0.04, 0.5, 2.9], [x + 0.95, 2.72, 0], undefined, 0);
  }
  for (let i = 0; i < 4; i++) box(group, i === 1 ? m.lampWhite : m.lampScreen, [0.8, 0.6, 0.04], [-2.05 + i * 1.1, 1.5, 1.71], undefined, 0);
  box(group, m.dark, [0.9, 1.3, 0.04], [2.2, 0.8, 1.71], undefined, 0);
  box(group, m.green, [5.62, 0.14, 3.42], [0, 2.15, 0], undefined, 0);
  cylinder(group, m.steel, 0.24, 3.4, [-2.3, 3.2, -1.2], "y", 24);
  return group;
}
