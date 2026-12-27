import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, type Material, IcosahedronGeometry, LineCurve3, TubeGeometry, CanvasTexture, CatmullRomCurve3, ConeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, NormalBlending, type Object3D, PlaneGeometry, PointLight, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector2, Vector3 } from "three";
import { cssColor } from "../support";
import { glowTexture } from "./dataFlow";
import { bake, box, cylinder, moving, pipe, put, ring, smooth, vessel, type Machine, type Materials, type Point } from "./parts";
import { createRobot, follow, tipOf, TOOL_LENGTH } from "./robot";

const HALF = Math.PI / 2;

function gauge(parent: Object3D, m: Materials, at: Point, radius = 0.2) {
  const group = put(parent, new Group(), at);
  cylinder(group, m.steel, radius, 0.1, [0, 0, 0], "z");
  cylinder(group, m.white, radius * 0.86, 0.02, [0, 0, 0.05], "z");
  const needle = put(group, moving(new Group()), [0, 0, 0.07]);
  box(needle, m.lampRed, [0.025, radius * 0.7, 0.01], [0, radius * 0.28, 0]);
  return (value: number) => {
    needle.rotation.z = 2 - value * 4;
  };
}

/** Two cones tip to tip: the P&ID valve symbol is a drawing of exactly this. */
function valve(parent: Object3D, m: Materials, at: Point, axis: "x" | "y", isControlled = false) {
  const group = put(parent, new Group(), at, axis === "x" ? [0, 0, 0] : [0, 0, HALF]);
  for (const side of [1, -1]) {
    put(group, new Mesh(new ConeGeometry(0.19, 0.3, 24), m.green), [side * 0.13, 0, 0], [0, 0, side * HALF]);
    cylinder(group, m.steel, 0.2, 0.06, [side * 0.3, 0, 0], "x");
  }
  const stem = put(group, new Group(), [0, 0, 0], axis === "x" ? [0, 0, 0] : [HALF, 0, 0]);
  cylinder(stem, m.steel, 0.035, 0.44, [0, 0.24, 0]);
  if (isControlled) {
    cylinder(stem, m.green, [0.26, 0.3], 0.1, [0, 0.5, 0]);
    cylinder(stem, m.green, [0.12, 0.26], 0.14, [0, 0.62, 0]);
  } else {
    ring(stem, m.lampRed, 0.17, 0.025, [0, 0.46, 0], [HALF, 0, 0]);
    box(stem, m.lampRed, [0.32, 0.025, 0.03], [0, 0.46, 0]);
    box(stem, m.lampRed, [0.03, 0.025, 0.32], [0, 0.46, 0]);
  }
}

const flange = (parent: Object3D, m: Materials, at: Point, axis: "x" | "y" | "z", radius = 0.18) => cylinder(parent, m.steel, radius, 0.09, at, axis);

/** A QR-style label (decorative, it encodes nothing). */
export function createQrMaterial() {
  const size = 25;
  const cell = 10;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size * cell;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0b0d0f";
  for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) if ((x * 7 + y * 13 + x * y * 3) % 11 < 5) ctx.fillRect(x * cell, y * cell, cell, cell);
  for (const [x, y] of [[2, 2], [16, 2], [2, 16]]) {
    for (const [inset, color] of [[-1, "#fff"], [0, "#0b0d0f"], [1, "#fff"], [2, "#0b0d0f"]] as const) {
      ctx.fillStyle = color;
      ctx.fillRect((x + inset) * cell, (y + inset) * cell, (7 - inset * 2) * cell, (7 - inset * 2) * cell);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return new MeshStandardMaterial({ map: texture, roughness: 0.7 });
}

/* Process skid: two vessels, a pump and the piping between them */
export function createProcessSkid(m: Materials): Machine & { flows: Point[][] } {
  const group = new Group();
  for (const z of [-1.5, 1.5]) box(group, m.grey, [6.2, 0.2, 0.2], [0, 0.12, z]);
  for (const x of [-3, -1, 1, 3]) box(group, m.grey, [0.2, 0.18, 3], [x, 0.12, 0]);
  box(group, m.dark, [6, 0.04, 2.9], [0, 0.24, 0], undefined, 0);

  // Vessel 1 with a sight glass
  vessel(group, m.steel, 0.95, 2.5, [-1.8, 2.45, -0.4]);
  for (const a of [0.8, 2.4, 3.9, 5.5]) cylinder(group, m.grey, 0.07, 1.2, [-1.8 + Math.cos(a) * 0.75, 0.75, -0.4 + Math.sin(a) * 0.75], "y", 12);
  for (const y of [1.5, 3.4]) ring(group, m.grey, 0.96, 0.03, [-1.8, y, -0.4], [HALF, 0, 0]);
  box(group, m.dark, [0.2, 1.7, 0.08], [-1.8, 2.45, 0.57], undefined, 0.03);
  const level = put(group, moving(new Group()), [-1.8, 1.65, 0.62]);
  box(level, m.lampBlue, [0.09, 1, 0.03], [0, 0.5, 0], undefined, 0);

  // Vessel 2
  vessel(group, m.white, 0.7, 2, [1.9, 2.35, -0.5]);
  for (const a of [0.8, 2.4, 3.9, 5.5]) cylinder(group, m.grey, 0.06, 1.3, [1.9 + Math.cos(a) * 0.55, 0.8, -0.5 + Math.sin(a) * 0.55], "y", 12);

  // Pump and motor
  box(group, m.dark, [1.7, 0.14, 0.7], [0.1, 0.34, 0.9]);
  cylinder(group, m.blue, 0.36, 0.3, [-0.5, 0.78, 0.9], "x");
  cylinder(group, m.steel, 0.07, 0.4, [-0.2, 0.78, 0.9], "x", 12);
  cylinder(group, m.blue, 0.28, 0.8, [0.45, 0.78, 0.9], "x");
  for (let i = 0; i < 7; i++) cylinder(group, m.blue, 0.33, 0.035, [0.14 + i * 0.1, 0.78, 0.9], "x");
  box(group, m.dark, [0.26, 0.16, 0.2], [0.45, 1.12, 0.9]);
  const coupling = put(group, moving(new Group()), [-0.2, 0.78, 0.9]);
  box(coupling, m.yellow, [0.12, 0.24, 0.1], [0, 0, 0], undefined, 0);

  // Vessel 1 -> pump -> control valve -> vessel 2 -> back over the top
  const suction: Point[] = [[-1.8, 1.05, -0.4], [-1.8, 0.62, -0.4], [-1.8, 0.62, 0.9], [-0.6, 0.78, 0.9]];
  const discharge: Point[] = [[-0.5, 1.1, 0.9], [-0.5, 1.95, 0.9], [1.9, 1.95, 0.9], [1.9, 1.95, 0.1]];
  const back: Point[] = [[1.9, 3.6, -0.5], [1.9, 4.35, -0.5], [-1.8, 4.35, -0.5], [-1.8, 3.95, -0.4]];
  pipe(group, m.steel, suction, 0.1);
  pipe(group, m.steel, discharge, 0.1);
  pipe(group, m.steel, back, 0.09);
  flange(group, m, [-0.5, 1.22, 0.9], "y");
  flange(group, m, [1.9, 1.95, 0.25], "z");
  flange(group, m, [1.9, 3.75, -0.5], "y");
  flange(group, m, [-1.8, 4.1, -0.45], "y");
  valve(group, m, [0.75, 1.95, 0.9], "x", true);
  valve(group, m, [0.2, 4.35, -0.5], "x");
  const setPressure = gauge(group, m, [-0.05, 2.3, 0.95], 0.2);
  cylinder(group, m.steel, 0.03, 0.3, [-0.05, 2.08, 0.9]);

  return {
    group,
    flows: [suction, discharge, back],
    tagAt: new Vector3(0.1, 5.7, 0),
    update(t) {
      level.scale.y = 0.85 + Math.sin(t * 0.5) * 0.35;
      coupling.rotation.x = t * 14;
      setPressure(0.55 + Math.sin(t * 1.3) * 0.08 + Math.sin(t * 7) * 0.012);
    },
  };
}

function controlScreen() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#07131c";
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 28, 124, 96);
  ctx.beginPath();
  ctx.arc(86, 76, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#60a5fa";
  [80, 58, 70, 46, 62].forEach((w, i) => ctx.fillRect(166, 32 + i * 20, w, 8));
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(24, 148, 150, 14);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/* CNC machining centre with a moving spindle behind the window */
export function createCnc(m: Materials): Machine {
  const group = new Group();
  box(group, m.dark, [5, 0.25, 3], [0, 0.13, 0]);
  box(group, m.white, [5.1, 0.95, 3.1], [0, 0.72, 0], undefined, 0.08);
  box(group, m.white, [5.1, 0.5, 3.1], [0, 3.75, 0], undefined, 0.08);
  box(group, m.dark, [5.1, 2.4, 0.14], [0, 2.35, -1.48]);
  box(group, m.white, [0.8, 2.4, 3.1], [-2.15, 2.35, 0], undefined, 0.06);
  box(group, m.white, [1.5, 2.4, 3.1], [1.8, 2.35, 0], undefined, 0.06);
  box(group, m.green, [5.12, 0.1, 3.12], [0, 1.24, 0], undefined, 0.02);
  box(group, m.dark, [2.95, 0.04, 2.9], [-0.35, 1.3, 0], undefined, 0);
  // On the roof: electrics and vent slots
  box(group, m.grey, [1.5, 0.4, 1.3], [1.5, 4.18, -0.6]);
  for (let i = 0; i < 5; i++) box(group, m.dark, [1.1, 0.02, 0.07], [1.5, 4.39, -1 + i * 0.2], undefined, 0);
  box(group, m.grey, [2.4, 0.03, 1.1], [-0.6, 4.01, 0.7], undefined, 0);
  // Sliding door, rails and handle
  for (const y of [1.25, 3.45]) box(group, m.dark, [2.9, 0.09, 0.14], [-0.35, y, 1.52], undefined, 0.02);
  for (const x of [-1.7, -0.35, 1]) box(group, m.dark, [0.09, 2.2, 0.1], [x, 2.35, 1.54], undefined, 0.02);
  box(group, m.glass, [2.7, 2.1, 0.03], [-0.35, 2.35, 1.52], undefined, 0);
  cylinder(group, m.chrome, 0.04, 0.8, [-0.2, 2.3, 1.68], "y", 12);
  // Control panel
  box(group, m.dark, [1.05, 1.3, 0.16], [1.85, 2.55, 1.62], [-0.1, 0, 0]);
  const screen = new MeshBasicMaterial({ map: controlScreen(), toneMapped: false });
  put(group, moving(new Mesh(new PlaneGeometry(0.88, 0.62), screen)), [1.85, 2.82, 1.735], [-0.1, 0, 0]);
  for (let i = 0; i < 12; i++) box(group, m.grey, [0.1, 0.07, 0.03], [1.52 + (i % 6) * 0.13, 2.28 - Math.floor(i / 6) * 0.12, 1.69], [-0.1, 0, 0], 0);
  cylinder(group, m.lampRed, 0.07, 0.08, [2.2, 1.99, 1.68], "z", 16);
  // Cooling vents, chip conveyor and signal tower
  for (let i = 0; i < 6; i++) box(group, m.dark, [0.9, 0.04, 0.02], [1.8, 0.5 + i * 0.1, 1.56], undefined, 0);
  box(group, m.grey, [1.1, 0.4, 1], [-3, 0.5, 0.3]);
  box(group, m.grey, [0.35, 1.5, 0.9], [-3.45, 1.1, 0.3], [0, 0, 0.35]);
  cylinder(group, m.steel, 0.035, 0.35, [2.2, 4.15, 1], "y", 10);
  [m.lampGreen, m.lampAmber, m.lampRed].forEach((lamp, i) => cylinder(group, lamp, 0.1, 0.17, [2.2, 4.4 + i * 0.18, 1], "y", 20));

  // Inside: light, table with a vice and the part, spindle
  box(group, m.lampWhite, [2.4, 0.05, 0.12], [-0.35, 3.44, 0.9], undefined, 0);
  put(group, new PointLight("#dcefff", 9, 5), [-0.35, 3, 0.6]);
  const table = put(group, moving(new Group()), [-0.35, 1.36, 0]);
  box(table, m.grey, [2.1, 0.16, 1.1], [0, 0, 0], undefined, 0.02);
  for (const z of [-0.3, 0, 0.3]) box(table, m.dark, [2.1, 0.02, 0.06], [0, 0.085, z], undefined, 0);
  box(table, m.blue, [0.9, 0.2, 0.7], [0, 0.18, 0], undefined, 0.02);
  box(table, m.steel, [0.8, 0.3, 0.6], [0, 0.42, 0], undefined, 0.02);
  cylinder(table, m.steel, 0.2, 0.1, [0, 0.6, 0]);
  const head = put(group, moving(new Group()), [-0.35, 2.75, -0.15]);
  box(head, m.white, [0.75, 0.95, 0.8], [0, 0.25, -0.2], undefined, 0.06);
  cylinder(head, m.dark, 0.24, 0.35, [0, -0.35, 0]);
  const spindle = put(head, moving(new Group()), [0, -0.6, 0]);
  cylinder(spindle, m.steel, [0.17, 0.1], 0.2);
  cylinder(spindle, m.chrome, 0.05, 0.32, [0, -0.22, 0], "y", 4);

  return {
    group,
    tagAt: new Vector3(-0.2, 5.6, 0),
    update(t) {
      // Mills around the part's boss, then retracts and starts over
      const cycle = (t % 9) / 9;
      const cut = smooth(cycle / 0.12) - smooth((cycle - 0.84) / 0.12);
      const angle = cycle * Math.PI * 6;
      table.position.x = -0.35 + Math.cos(angle) * 0.3 * cut;
      table.position.z = Math.sin(angle) * 0.24 * cut;
      head.position.y = 3 - cut * 0.27;
      spindle.rotation.y = t * 26;
    },
  };
}

/* Welding robot working along a seam. `onSpark` gets the arc's position, or null while it is off. */
export function createWelder(m: Materials, onSpark: (at: Vector3 | null) => void): Machine {
  const group = new Group();
  const { group: robot, aim } = createRobot(m, m.orange, (tool) => {
    cylinder(tool, m.dark, 0.09, 0.2, [0, 0.36, 0]);
    cylinder(tool, m.copper, [0.03, 0.06], TOOL_LENGTH - 0.46, [0, (TOOL_LENGTH + 0.46) / 2, 0], "y", 16);
    pipe(tool, m.rubber, [[0, 0.3, 0.1], [0.3, 0.1, 0.2], [0.35, -0.5, 0.2]], 0.035, 0.3);
  });
  put(group, robot, [-1.3, 0, 0]);
  // Fixture with the part being welded
  for (const x of [-0.6, 0.6]) for (const z of [-0.9, 0.9]) box(group, m.dark, [0.12, 0.9, 0.12], [1.3 + x, 0.45, z]);
  box(group, m.grey, [1.6, 0.14, 2.3], [1.3, 0.95, 0]);
  box(group, m.steel, [0.9, 0.08, 1.9], [1.3, 1.06, 0], undefined, 0.01);
  box(group, m.steel, [0.08, 0.5, 1.9], [1.42, 1.34, 0], undefined, 0.01);
  for (const z of [-0.95, 0.95]) box(group, m.yellow, [0.4, 0.22, 0.12], [1.1, 1.15, z]);
  // Controller and wire feeder
  box(group, m.white, [0.9, 1.5, 0.8], [-1.6, 0.8, -2]);
  box(group, m.dark, [0.5, 0.36, 0.03], [-1.6, 1.2, -1.59], undefined, 0);
  cylinder(group, m.lampGreen, 0.04, 0.04, [-1.35, 0.85, -1.59], "z", 12);

  const seam = (z: number, height: number, at: number) => ({ at, yaw: Math.atan2(-z, 2.6), reach: Math.hypot(2.6, z), height });
  const stops = [seam(0.8, 1.7, 0.02), seam(0.8, 1.14, 0.12), seam(-0.8, 1.14, 0.72), seam(-0.8, 1.9, 0.82)];
  return {
    group,
    tagAt: new Vector3(-0.3, 5.1, 0),
    update(t) {
      const phase = (t % 11) / 11;
      const target = follow(stops, phase);
      aim(target);
      onSpark(phase > 0.13 && phase < 0.71 ? group.localToWorld(tipOf(target).add(robot.position)) : null);
    },
  };
}

/* Piston compressor on its air receiver */
export function createCompressor(m: Materials): Machine {
  const group = new Group();
  vessel(group, m.blue, 0.85, 3.4, [0, 1.25, 0], "x");
  for (const x of [-1.2, 1.2]) for (const z of [-0.5, 0.5]) box(group, m.dark, [0.3, 0.75, 0.16], [x, 0.36, z], [z > 0 ? -0.2 : 0.2, 0, 0]);
  for (const x of [-1, 1]) cylinder(group, m.blue, 0.87, 0.05, [x, 1.25, 0], "x", 48);
  box(group, m.dark, [2.9, 0.12, 1.1], [0, 2.12, 0]);
  // Crankcase with two finned cylinders in a V
  box(group, m.grey, [0.95, 0.7, 0.8], [-0.75, 2.5, -0.05], undefined, 0.12);
  for (const side of [-1, 1]) {
    const block = put(group, new Group(), [-0.75 + side * 0.25, 2.8, -0.05], [0, 0, -side * 0.5]);
    cylinder(block, m.grey, 0.22, 0.75, [0, 0.35, 0]);
    for (let i = 0; i < 7; i++) cylinder(block, m.grey, 0.31, 0.035, [0, 0.12 + i * 0.085, 0]);
    cylinder(block, m.dark, 0.29, 0.14, [0, 0.78, 0]);
  }
  pipe(group, m.copper, [[-0.35, 3.55, -0.05], [0.1, 3.75, -0.2], [0.25, 3.1, -0.3], [0.25, 2.05, -0.3]], 0.05, 0.35);
  // Electric motor
  cylinder(group, m.green, 0.36, 0.85, [1, 2.56, -0.1], "z");
  for (let i = 0; i < 8; i++) cylinder(group, m.green, 0.41, 0.035, [1, 2.56, -0.42 + i * 0.09], "z");
  box(group, m.dark, [0.3, 0.18, 0.3], [1, 3.02, -0.1]);
  // Flywheel, motor pulley and belt
  const wheel = put(group, moving(new Group()), [-0.75, 2.6, 0.55]);
  ring(wheel, m.dark, 0.6, 0.07);
  cylinder(wheel, m.steel, 0.13, 0.18, [0, 0, 0], "z");
  for (let i = 0; i < 5; i++) box(wheel, m.steel, [0.1, 0.56, 0.06], [Math.sin((i * Math.PI) / 2.5) * 0.32, Math.cos((i * Math.PI) / 2.5) * 0.32, 0], [0, 0, (-i * Math.PI) / 2.5], 0.02);
  const pulley = put(group, moving(new Group()), [1, 2.56, 0.55]);
  cylinder(pulley, m.dark, 0.22, 0.12, [0, 0, 0], "z");
  box(pulley, m.steel, [0.3, 0.07, 0.02], [0, 0, 0.07], undefined, 0);
  for (const [y1, y2] of [[3.24, 2.79], [1.96, 2.33]]) {
    box(group, m.rubber, [Math.hypot(1.75, y2 - y1), 0.05, 0.09], [0.125, (y1 + y2) / 2, 0.55], [0, 0, Math.atan2(y2 - y1, 1.75)], 0);
  }
  const setPressure = gauge(group, m, [0.55, 1.75, 0.82], 0.24);
  cylinder(group, m.steel, 0.035, 0.3, [0.55, 1.65, 0.7], "z", 10);
  // Outlet to the plant's air line
  pipe(group, m.steel, [[1.6, 1.9, 0], [1.6, 2.3, 0], [2.7, 2.3, 0], [2.7, 0.1, 0]], 0.08);
  valve(group, m, [2.15, 2.3, 0], "x");

  return {
    group,
    tagAt: new Vector3(0, 4.8, 0),
    update(t) {
      wheel.rotation.z = -t * 7;
      pulley.rotation.z = -t * 19;
      setPressure(0.6 + Math.sin(t * 0.8) * 0.14);
    },
  };
}

/* Oil-filled power transformer */
export function createTransformer(m: Materials): Machine {
  const group = new Group();
  for (const z of [-0.6, 0.6]) box(group, m.dark, [3.6, 0.24, 0.24], [0, 0.14, z]);
  box(group, m.grey, [3.1, 2.4, 1.6], [0, 1.5, 0], undefined, 0.06);
  box(group, m.grey, [3.4, 0.14, 1.9], [0, 2.76, 0], undefined, 0.03);
  for (let i = 0; i < 13; i++) cylinder(group, m.steel, 0.035, 0.06, [-1.56 + i * 0.26, 2.86, 0.86], "y", 6);
  // Cooling radiators
  for (const z of [1.05, -1.05]) {
    for (let i = 0; i < 14; i++) {
      if (z > 0 && i > 5 && i < 8) continue; // room for the name plate
      box(group, m.grey, [0.07, 1.9, 0.5], [-1.4 + i * 0.215, 1.45, z], undefined, 0.02);
    }
    for (const y of [0.62, 2.28]) cylinder(group, m.grey, 0.07, 2.9, [0, y, z], "x", 12);
  }
  // High-voltage bushings: stacked porcelain sheds
  const profile: Vector2[] = [new Vector2(0, 0)];
  for (let i = 0; i < 8; i++) profile.push(new Vector2(0.12, i * 0.13), new Vector2(0.25 - i * 0.01, i * 0.13 + 0.05), new Vector2(0.12, i * 0.13 + 0.09));
  profile.push(new Vector2(0.07, 1.08), new Vector2(0, 1.1));
  for (const x of [-1, 0, 1]) {
    cylinder(group, m.steel, 0.24, 0.12, [x, 2.88, 0.25]);
    put(group, new Mesh(new LatheGeometry(profile, 28), m.ceramic), [x, 2.92, 0.25]);
    cylinder(group, m.copper, 0.05, 0.3, [x, 4.12, 0.25], "y", 12);
    const line = new CatmullRomCurve3([new Vector3(x, 4.2, 0.25), new Vector3(x * 1.2, 4.6, -2.5), new Vector3(x * 1.5, 7, -7)]).getPoints(6).map((p) => p.toArray() as Point);
    pipe(group, m.dark, line, 0.03, 0.8);
  }
  // Oil conservator
  cylinder(group, m.grey, 0.36, 2.4, [0, 3.85, -0.75], "x");
  for (const x of [-0.8, 0.8]) box(group, m.grey, [0.12, 0.75, 0.3], [x, 3.2, -0.75]);
  // Warning plate
  box(group, m.yellow, [0.36, 0.36, 0.03], [0, 1.75, 0.83], undefined, 0);
  for (const [x, y, r] of [[0.03, 0.06, 0.5], [-0.03, -0.06, 0.5]]) box(group, m.rubber, [0.04, 0.17, 0.02], [x, 1.75 + y, 0.85], [0, 0, -r], 0);
  box(group, m.white, [0.4, 0.26, 0.03], [0, 1.25, 0.83], undefined, 0);
  const setTemperature = gauge(group, m, [0, 2.32, 0.85], 0.18);

  return {
    group,
    tagAt: new Vector3(0, 6, 0),
    update(t) {
      setTemperature(0.5 + Math.sin(t * 0.4) * 0.1);
    },
  };
}

const BOX_GAP = 1.5;
const BELT_TOP = 0.95;
const PARCEL = 0.62;

function conveyor(parent: Object3D, m: Materials, x: number, direction: number) {
  const length = 4.6;
  const z = direction * (length / 2 - 0.6);
  for (const side of [-0.5, 0.5]) box(parent, m.blue, [0.1, 0.2, length], [x + side, BELT_TOP - 0.08, z], undefined, 0.02);
  for (let i = 0; i < 20; i++) cylinder(parent, m.steel, 0.07, 0.94, [x, BELT_TOP - 0.08, z - length / 2 + 0.12 + i * 0.23], "x", 12);
  for (const side of [-0.45, 0.45]) for (const end of [-0.42, 0.42]) box(parent, m.dark, [0.1, BELT_TOP - 0.15, 0.1], [x + side, (BELT_TOP - 0.15) / 2, z + end * length]);
  // Scanner tunnel at the far end, where parcels enter and leave
  const end = z + direction * (length / 2);
  box(parent, m.white, [1.5, 0.2, 1.3], [x, 2.05, end], undefined, 0.05);
  for (const side of [-0.68, 0.68]) box(parent, m.white, [0.16, 2, 1.3], [x + side, 1.05, end], undefined, 0.04);
  box(parent, m.rubber, [1.2, 1.1, 0.04], [x, 1.45, end], undefined, 0);
}

/* Handling robot moving parcels from one conveyor to another */
export function createHandlingCell(m: Materials, qr: Material): Machine {
  const group = new Group();
  const { group: robot, aim } = createRobot(m, m.white, (tool) => {
    box(tool, m.dark, [0.6, 0.08, 0.5], [0, 0.42, 0]);
    for (const x of [-0.2, 0.2]) for (const z of [-0.16, 0.16]) cylinder(tool, m.rubber, [0.08, 0.04], TOOL_LENGTH - 0.46, [x, (TOOL_LENGTH + 0.46) / 2, z], "y", 14);
  });
  group.add(robot);
  conveyor(group, m, 2.2, -1);
  conveyor(group, m, -2.2, -1);

  const parcel = () => {
    const item = put(group, moving(new Group()));
    box(item, m.card, [PARCEL, PARCEL, PARCEL], [0, PARCEL / 2, 0], undefined, 0.02);
    put(item, new Mesh(new PlaneGeometry(0.42, 0.42), qr), [0, PARCEL + 0.006, 0], [-HALF, 0, 0]);
    return item;
  };
  const incoming = [0, 1, 2].map(parcel);
  const outgoing = [0, 1, 2].map(parcel);
  const carried = parcel();
  const top = BELT_TOP + PARCEL;
  const stops = [
    { at: 0.04, yaw: 0, reach: 2.2, height: top + 0.9 },
    { at: 0.14, yaw: 0, reach: 2.2, height: top },
    { at: 0.17, yaw: 0, reach: 2.2, height: top },
    { at: 0.28, yaw: -0.4, reach: 2.1, height: top + 1 },
    { at: 0.46, yaw: -Math.PI + 0.3, reach: 2.1, height: top + 0.9 },
    { at: 0.56, yaw: -Math.PI, reach: 2.2, height: top },
    { at: 0.6, yaw: -Math.PI, reach: 2.2, height: top },
    { at: 0.7, yaw: -Math.PI + 0.3, reach: 2.1, height: top + 0.9 },
  ];
  return {
    group,
    tagAt: new Vector3(0, 5.2, 0),
    update(t) {
      const phase = (t % 8) / 8;
      const target = follow(stops, phase);
      aim(target);
      const hasPicked = phase > 0.155;
      const hasPlaced = phase > 0.58;
      const fed = smooth((phase - 0.3) / 0.3) * BOX_GAP;
      incoming.forEach((item, i) => {
        item.position.set(2.2, BELT_TOP, -(i * BOX_GAP - fed));
        item.visible = i > 0 || !hasPicked;
      });
      const sent = smooth((phase - 0.68) / 0.3) * BOX_GAP;
      outgoing.forEach((item, i) => {
        item.position.set(-2.2, BELT_TOP, -(i * BOX_GAP + sent));
        item.visible = i > 0 || hasPlaced;
      });
      carried.visible = hasPicked && !hasPlaced;
      carried.position.copy(tipOf(target)).y -= PARCEL;
      carried.rotation.y = target.yaw;
    },
  };
}

export const LAP_S = 46;
export const LANE_X = 4.8;

/* Driverless vehicle carrying a QR-labelled pallet around the aisle. `start` is its place on the lap (0–1). */
export function createVehicle(m: Materials, qr: Material, start: number, load: "crate" | "cartons" | "drums") {
  const group = moving(new Group());
  box(group, m.white, [1.4, 0.34, 2.1], [0, 0.32, 0], undefined, 0.12);
  box(group, m.dark, [1.46, 0.14, 2.16], [0, 0.18, 0], undefined, 0.06);
  box(group, m.lampGreen, [1.42, 0.04, 2.12], [0, 0.28, 0], undefined, 0);
  cylinder(group, m.dark, 0.12, 0.14, [0, 0.55, 0.95]);
  // Wooden pallet
  for (const x of [-0.55, 0, 0.55]) box(group, m.card, [0.14, 0.12, 1.4], [x, 0.56, -0.12], undefined, 0);
  for (let i = 0; i < 6; i++) box(group, m.card, [1.25, 0.04, 0.17], [0, 0.64, -0.72 + i * 0.24], undefined, 0);
  if (load === "crate") {
    box(group, m.blue, [1.14, 0.8, 1.24], [0, 1.07, -0.12], undefined, 0.05);
    for (const y of [0.85, 1.3]) box(group, m.dark, [1.16, 0.03, 1.26], [0, y, -0.12], undefined, 0);
  } else if (load === "cartons") {
    for (const x of [-0.285, 0.285]) for (const z of [-0.43, 0.19]) for (const y of [0.87, 1.27]) box(group, m.card, [0.56, 0.39, 0.61], [x, y, z], undefined, 0.015);
  } else {
    for (const x of [-0.29, 0.29]) for (const z of [-0.42, 0.18]) {
      cylinder(group, m.green, 0.275, 0.78, [x, 1.06, z]);
      for (const y of [0.82, 1.06, 1.3]) ring(group, m.green, 0.275, 0.018, [x, y, z], [HALF, 0, 0]);
    }
    box(group, m.white, [0.9, 0.02, 0.9], [0, 1.46, -0.12], undefined, 0);
  }
  // One label per pallet, on the top where the gate reads it
  if (load !== "crate") box(group, m.white, [0.84, 0.016, 0.84], [0, 1.474, -0.12], undefined, 0);
  put(group, new Mesh(new PlaneGeometry(0.76, 0.76), qr), [0, 1.488, -0.12], [-HALF, 0, Math.PI]);
  // Down the left lane beside the control desk, round behind the viewer, and back up the right lane
  const track = new CatmullRomCurve3([[-LANE_X, -14], [-LANE_X, -4], [-LANE_X, 4], [-LANE_X, 11.5], [-2, 15], [2, 15], [LANE_X, 11.5], [LANE_X, 4], [LANE_X, -4], [LANE_X, -14], [2, -21], [-2, -21]].map(([x, z]) => new Vector3(x, 0, z)), true, "centripetal");
  const ahead = new Vector3();
  return {
    group,
    /** Laps completed: each one carries a new pallet. */
    lapAt: (t: number) => Math.floor(t / LAP_S + start),
    update(t: number) {
      const u = (t / LAP_S + start) % 1;
      track.getPointAt(u, group.position);
      track.getPointAt((u + 0.01) % 1, ahead);
      group.lookAt(ahead);
    },
  };
}

/* Gate over one lane that reads the pallets' labels: a white portal with light strips and two scanners */
export function createScanGate(m: Materials) {
  const group = new Group();
  const strip = new MeshStandardMaterial({ roughness: 0.4 });
  for (const x of [-1.02, 1.02]) {
    box(group, m.white, [0.2, 2.5, 0.5], [x, 1.25, 0], undefined, 0.05);
    for (const z of [-0.256, 0.256]) box(group, strip, [0.09, 1.7, 0.02], [x, 1.45, z], undefined, 0);
    box(group, m.yellow, [0.3, 0.42, 0.6], [x, 0.21, 0], undefined, 0.04);
    box(group, m.dark, [0.31, 0.1, 0.61], [x, 0.24, 0], undefined, 0);
  }
  box(group, m.white, [2.3, 0.3, 0.56], [0, 2.6, 0], undefined, 0.07);
  for (const z of [-0.286, 0.286]) box(group, strip, [1.7, 0.08, 0.02], [0, 2.6, z], undefined, 0);
  for (const x of [-0.42, 0.42]) {
    box(group, m.dark, [0.3, 0.2, 0.34], [x, 2.36, 0], undefined, 0.03);
    cylinder(group, m.lampBlue, 0.07, 0.03, [x, 2.25, 0], "y", 16);
  }
  const beam = new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide, fog: false, toneMapped: false });
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array([0, 2.25, 0, -0.88, 0.04, 0, 0.88, 0.04, 0]), 3));
  const fan = put(group, moving(new Mesh(shape, beam)));
  return {
    group,
    update(t: number, isReading: boolean) {
      fan.visible = isReading;
      fan.castShadow = false;
      fan.position.z = Math.sin(t * 9) * 0.6;
      strip.emissiveIntensity = isReading ? 1.7 + Math.sin(t * 18) * 0.6 : 0.75;
    },
    applyTheme(isLight: boolean) {
      const accent = cssColor("--color-accent");
      strip.color.set(accent);
      strip.emissive.set(accent);
      beam.color.set(accent);
      beam.opacity = isLight ? 0.45 : 0.4;
    },
  };
}

/** Stops on the data's way, seen from the hub's base. */
export const DATA_CENTRE = new Vector3(0, 4.5, 0);
export const CLOUD = new Vector3(-8, 11, 0);
export const AI = new Vector3(8, 11, 0);

/* Where the data goes: the data centre, the cloud above it, and the AI that sends commands back */
/* Edge gateway: the cabinet on the shop floor that collects the machines' data and passes it on */
export function createEdge(m: Materials) {
  const group = new Group();
  box(group, m.dark, [3.4, 0.3, 2], [0, 0.15, 0]);
  box(group, m.grey, [2.9, 3.3, 1.4], [0, 1.95, 0], undefined, 0.08);
  box(group, m.dark, [2.5, 2.9, 0.06], [0, 1.95, 0.7], undefined, 0.03);
  for (let row = 0; row < 3; row++) {
    for (let k = 0; k < 4; k++) {
      const x = -0.87 + k * 0.58;
      box(group, k === 3 ? m.blue : m.white, [0.46, 0.62, 0.12], [x, 1.05 + row * 0.9, 0.76], undefined, 0.03);
      box(group, (row + k) % 3 ? m.lampGreen : m.lampBlue, [0.26, 0.09, 0.03], [x, 1.2 + row * 0.9, 0.83], undefined, 0);
    }
  }
  for (const x of [-1.1, 1.1]) {
    cylinder(group, m.rubber, 0.05, 1, [x, 4.05, -0.3], "y", 10);
    put(group, new Mesh(new SphereGeometry(0.1, 12, 8), m.lampGreen), [x, 4.6, -0.3]);
  }
  return { group };
}

export function createHub(m: Materials) {
  const group = new Group();
  cylinder(group, m.dark, 5, 0.3, [0, 0.15, 0], "y", 64);
  ring(group, m.lampGreen, 4.9, 0.04, [0, 0.32, 0], [HALF, 0, 0]);
  for (let i = -2; i <= 2; i++) {
    const rack = put(group, new Group(), [Math.sin(i * 0.5) * 3.4, 0.3, -Math.cos(i * 0.5) * 3.4 + 2.4], [0, -i * 0.5, 0]);
    box(rack, m.dark, [1.45, 4, 1.1], [0, 2, 0], undefined, 0.05);
    for (let row = 0; row < 11; row++) {
      box(rack, m.grey, [1.2, 0.22, 0.03], [0, 0.45 + row * 0.32, 0.56], undefined, 0);
      for (let k = 0; k < 4; k++) if ((row * 5 + k * 3 + i + 9) % 4) box(rack, (row + k + i + 9) % 5 ? m.lampGreen : m.lampBlue, [0.06, 0.06, 0.02], [-0.5 + k * 0.13, 0.45 + row * 0.32, 0.59], undefined, 0);
    }
  }
  // Cloud: soft overlapping puffs
  const vapour = new MeshStandardMaterial({ roughness: 1, fog: false });
  const cloud = put(group, moving(new Group()), CLOUD.toArray());
  for (const [x, y, z, r] of [[0, 0.35, 0, 1.45], [-1.5, -0.15, 0.1, 1], [1.5, -0.1, 0.1, 1.1], [-0.75, 0.05, 0.6, 0.95], [0.8, 0, 0.6, 0.95], [-2.35, -0.45, 0, 0.62], [2.45, -0.45, 0, 0.62]]) {
    put(cloud, new Mesh(new SphereGeometry(r, 28, 18), vapour), [x, y, z]);
  }
  // AI: a turning network globe, never hidden by fog
  const accent = new MeshBasicMaterial({ fog: false, toneMapped: false });
  const info = new MeshBasicMaterial({ fog: false, toneMapped: false });
  const texture = glowTexture();
  const halo = new SpriteMaterial({ map: texture, transparent: true, depthWrite: false, fog: false, toneMapped: false });
  const glow = put(group, moving(new Sprite(halo)), AI.toArray());
  const globe = put(group, moving(new Group()), AI.toArray());
  const shell = new IcosahedronGeometry(2, 1);
  const corners = shell.getAttribute("position");
  const seen = new Set<string>();
  const joined = new Set<string>();
  for (let i = 0; i < corners.count; i += 3) {
    const triangle = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(corners, i + k));
    triangle.forEach((from, k) => {
      const to = triangle[(k + 1) % 3];
      const nameOf = (p: Vector3) => p.toArray().map((v) => v.toFixed(2)).join();
      if (!seen.has(nameOf(from))) {
        put(globe, new Mesh(new SphereGeometry(seen.size % 3 ? 0.11 : 0.17, 12, 8), seen.size % 3 ? accent : info), from.toArray());
        seen.add(nameOf(from));
      }
      const edge = [nameOf(from), nameOf(to)].sort().join("|");
      if (joined.has(edge)) return;
      joined.add(edge);
      put(globe, new Mesh(new TubeGeometry(new LineCurve3(from, to), 1, 0.026, 5), accent));
    });
  }
  shell.dispose();
  put(group, moving(new Mesh(new SphereGeometry(0.6, 24, 16), accent)), AI.toArray());
  return {
    group,
    /** `effort` from 0 to 1: how hard the AI is working on something */
    update(t: number, effort: number) {
      globe.rotation.set(0.35, t * 0.35, 0);
      globe.scale.setScalar(1 + effort * (0.14 + Math.sin(t * 6) * 0.06));
      cloud.position.y = CLOUD.y + Math.sin(t * 0.7) * 0.15;
      glow.scale.setScalar(7 + Math.sin(t * 2.4) * 0.6 + effort * (3 + Math.sin(t * 6)));
    },
    applyTheme(isLight: boolean) {
      accent.color.set(cssColor("--color-accent"));
      info.color.set(cssColor("--color-info"));
      halo.color.set(cssColor("--color-accent"));
      vapour.color.set(isLight ? "#c4d6e4" : "#b9cbd8");
      vapour.emissive.set(isLight ? "#9db4c4" : "#2b4a5e");
      vapour.emissiveIntensity = isLight ? 0.12 : 0.6;
      halo.opacity = isLight ? 0.45 : 0.8;
      halo.blending = isLight ? NormalBlending : AdditiveBlending;
      halo.needsUpdate = true;
    },
  };
}

export const bakeAll = (groups: Group[]) => groups.forEach(bake);
