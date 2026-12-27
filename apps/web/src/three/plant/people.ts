import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Group, type Material, Mesh, PlaneGeometry, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { box, cylinder, moving, put, type Materials, type Point } from "./parts";

export type Look = { vest: Material; shirt: Material; trousers: Material; skin: Material; hair: Material; helmet?: Material; hasTiedHair?: boolean };
type Pose = "standing" | "tablet" | "walking" | "seated";

// Everything here is in metres, for a person 1.8 m tall.
const HIP = 0.93;
const SEATED_HIP = 0.57;
const KNEE = -0.43;
const FORWARD = new Vector3(0, 0, 1);

/** A closed skin over rings of points; every ring has the same number of points. */
function skinOver(parent: Group, material: Material, rings: Vector3[][]) {
  const sides = rings[0].length;
  const middle = (ring: Vector3[]) => ring.reduce((sum, point) => sum.add(point), new Vector3()).divideScalar(sides);
  const points = [...rings.flat(), middle(rings[0]), middle(rings[rings.length - 1])];
  const index: number[] = [];
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < sides; i++) {
      const [a, b] = [r * sides + i, r * sides + ((i + 1) % sides)];
      index.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  const last = (rings.length - 1) * sides;
  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides;
    index.push(points.length - 2, i, next, points.length - 1, last + next, last + i);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(points.flatMap(({ x, y, z }) => [x, y, z])), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(points.length * 2), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return put(parent, new Mesh(geometry, material));
}

/** An arm, leg or finger: a round shape along `points` that gets thicker and thinner. */
function limb(parent: Group, material: Material, points: Point[], radii: number[], sides = 14) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  const steps = (points.length - 1) * 5;
  const { normals, binormals } = curve.computeFrenetFrames(steps);
  const rings = normals.map((normal, i) => {
    const at = (i / steps) * (radii.length - 1);
    const from = Math.min(Math.floor(at), radii.length - 2);
    const radius = radii[from] + (radii[from + 1] - radii[from]) * (at - from);
    const centre = curve.getPoint(i / steps);
    return Array.from({ length: sides }, (_, k) => {
      const angle = (-k / sides) * Math.PI * 2;
      return centre.clone().addScaledVector(normal, Math.cos(angle) * radius).addScaledVector(binormals[i], Math.sin(angle) * radius);
    });
  });
  skinOver(parent, material, rings);
  ball(parent, material, points[0], [radii[0], radii[0], radii[0]]);
  ball(parent, material, points[points.length - 1], Array(3).fill(radii[radii.length - 1]) as Point);
}

function ball(parent: Group, material: Material, at: Point, size: Point) {
  const mesh = put(parent, new Mesh(new SphereGeometry(1, 16, 12), material), at);
  mesh.scale.set(...size);
  return mesh;
}

// Horizontal slices of a body part: height, half width, half depth, how far forward
type Slice = [y: number, width: number, depth: number, z: number];

function sliceAt(slices: Slice[], y: number): Slice {
  const i = Math.min(Math.max(slices.findIndex((slice) => slice[0] >= y), 1), slices.length - 1);
  const [low, high] = [slices[i - 1], slices[i]];
  const t = Math.min(Math.max((y - low[0]) / (high[0] - low[0]), 0), 1);
  const eased = t * t * (3 - 2 * t) * 0.5 + t * 0.5;
  return low.map((value, k) => (k ? value + (high[k] - value) * eased : y)) as Slice;
}

/** A body part from `from` to `to`, `grow` thicker than its slices (for clothes worn over it). */
function shape(parent: Group, material: Material, slices: Slice[], from = slices[0][0], to = slices[slices.length - 1][0], grow = 0) {
  const steps = Math.max(Math.round((to - from) / 0.018), 1);
  const rings = Array.from({ length: steps + 1 }, (_, i) => {
    const [y, width, depth, z] = sliceAt(slices, from + ((to - from) * i) / steps);
    return Array.from({ length: 28 }, (_, k) => {
      const angle = (k / 28) * Math.PI * 2;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      return new Vector3(Math.sign(c) * Math.abs(c) ** 0.86 * (width + grow), y, z + Math.sign(s) * Math.abs(s) ** 0.86 * (depth + grow));
    });
  });
  return skinOver(parent, material, rings);
}

const PELVIS: Slice[] = [[-0.09, 0.14, 0.1, 0], [0, 0.168, 0.118, -0.008], [0.11, 0.152, 0.106, 0]];
const TORSO: Slice[] = [[0.07, 0.17, 0.124, 0], [0.2, 0.158, 0.116, 0.004], [0.36, 0.182, 0.13, 0.004], [0.45, 0.186, 0.122, 0], [0.51, 0.15, 0.098, -0.006], [0.555, 0.082, 0.074, -0.01]];
const HEAD: Slice[] = [[-0.118, 0.022, 0.024, 0.05], [-0.1, 0.044, 0.05, 0.032], [-0.06, 0.06, 0.076, 0.014], [0, 0.072, 0.092, 0], [0.05, 0.075, 0.097, -0.005], [0.09, 0.063, 0.083, -0.008], [0.118, 0.03, 0.04, -0.01]];

/* Reflective tape or a zip running up the vest, following the chest */
function tape(body: Group, material: Material, x: number, width: number, from: number, to: number, side: 1 | -1) {
  const rings = Array.from({ length: 12 }, (_, i) => {
    const [y, w, d, z] = sliceAt(TORSO, from + ((to - from) * i) / 11);
    const surface = (at: number) => z + side * (d * (1 - Math.min(Math.abs(at / w), 1) ** 2.32) ** (1 / 2.32) + 0.005);
    const [a, b] = [x - (side * width) / 2, x + (side * width) / 2];
    return [new Vector3(a, y, surface(a) - side * 0.02), new Vector3(b, y, surface(b) - side * 0.02), new Vector3(b, y, surface(b)), new Vector3(a, y, surface(a))];
  });
  skinOver(body, material, rings);
}

function addBoot(leg: Group, m: Materials, [x, y, z]: Point) {
  limb(leg, m.boot, [[x, y + 0.1, z], [x, y + 0.04, z]], [0.053, 0.055]);
  ball(leg, m.boot, [x, y + 0.035, z + 0.075], [0.05, 0.043, 0.105]);
  ball(leg, m.boot, [x, y + 0.03, z - 0.015], [0.046, 0.045, 0.055]);
  box(leg, m.rubber, [0.1, 0.024, 0.27], [x, y - 0.008, z + 0.05], undefined, 0.011);
}

function addHand(arm: Group, skin: Material, wrist: Point, elbow: Point, side: number) {
  const hand = put(arm, new Group(), wrist);
  hand.quaternion.copy(new Quaternion().setFromUnitVectors(FORWARD, new Vector3(...wrist).sub(new Vector3(...elbow)).normalize()));
  ball(hand, skin, [0, 0, 0.05], [0.041, 0.02, 0.052]);
  for (let i = 0; i < 4; i++) limb(hand, skin, [[-0.028 + i * 0.019, 0, 0.08], [-0.028 + i * 0.019, -0.008, 0.115], [-0.027 + i * 0.018, -0.026, 0.14]], [0.0105, 0.0095, 0.008], 6);
  limb(hand, skin, [[-side * 0.034, 0, 0.03], [-side * 0.055, -0.008, 0.06], [-side * 0.052, -0.016, 0.085]], [0.013, 0.011, 0.009], 6);
}

function createHead(m: Materials, { skin, hair, helmet, hasTiedHair }: Look, hasHeadset: boolean) {
  const head = moving(new Group());
  shape(head, skin, HEAD);
  limb(head, skin, [[0, 0.018, 0.09], [0, -0.004, 0.101], [0, -0.022, 0.106]], [0.007, 0.01, 0.014], 8);
  for (const side of [-1, 1]) {
    ball(head, skin, [side * 0.075, -0.006, -0.004], [0.012, 0.03, 0.02]);
    ball(head, m.white, [side * 0.03, 0.014, 0.077], [0.014, 0.009, 0.01]);
    ball(head, m.rubber, [side * 0.03, 0.014, 0.084], [0.0065, 0.0075, 0.005]);
    box(head, hair, [0.036, 0.008, 0.012], [side * 0.031, 0.037, 0.087], [0, side * 0.3, -side * 0.08], 0);
  }
  box(head, m.lips, [0.044, 0.008, 0.01], [0, -0.056, 0.086], undefined, 0);
  const crown = put(head, new Mesh(new SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 1.75), hair), [0, 0.03, -0.014], [-0.5, 0, 0]);
  crown.scale.set(0.083, 0.1, 0.104);
  if (hasTiedHair) {
    ball(head, hair, [0, 0.0, -0.118], [0.036, 0.036, 0.032]);
    limb(head, hair, [[0, -0.01, -0.13], [0, -0.08, -0.15], [0, -0.17, -0.13]], [0.026, 0.03, 0.012], 10);
  }
  if (helmet) {
    const shell = put(head, new Group(), [0, 0.048, -0.006], [-0.06, 0, 0]);
    const dome = put(shell, new Mesh(new SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), helmet));
    dome.scale.set(0.102, 0.108, 0.126);
    const brim = cylinder(shell, helmet, 1, 0.012, [0, 0.002, 0.004]);
    brim.scale.set(0.112, 1, 0.137);
    const peak = cylinder(shell, helmet, 1, 0.011, [0, -0.002, 0.108], "y", 24);
    peak.scale.set(0.08, 1, 0.07);
    for (const x of [-0.03, 0, 0.03]) {
      const ridge = put(shell, new Mesh(new TorusGeometry(0.118 - Math.abs(x) * 0.18, 0.007, 6, 24, Math.PI), helmet), [x, -0.004, 0], [0, Math.PI / 2, 0]);
      ridge.scale.y = 0.94;
    }
  }
  if (hasHeadset) {
    const band = put(head, new Mesh(new TorusGeometry(0.09, 0.007, 8, 24, Math.PI), m.dark), [0, 0.02, -0.006]);
    band.scale.y = 1.28;
    for (const side of [-1, 1]) cylinder(head, m.dark, 0.033, 0.026, [side * 0.088, 0, -0.004], "x", 18);
    limb(head, m.dark, [[-0.09, -0.02, 0.01], [-0.08, -0.055, 0.07], [-0.03, -0.062, 0.108]], [0.004, 0.004, 0.007], 6);
  }
  return head;
}

/** A person facing +z, standing on the ground (or sitting on a chair 0.47 m high). */
export function createPerson(m: Materials, look: Look, pose: Pose = "standing") {
  const { vest, shirt, trousers, skin } = look;
  const isSeated = pose === "seated";
  const isWalking = pose === "walking";
  const hasTablet = pose === "tablet" || isWalking;
  const hip = isSeated ? SEATED_HIP : HIP;
  const group = moving(new Group());

  const legs = [-1, 1].map((side) => {
    const leg = put(group, isWalking ? moving(new Group()) : new Group(), [side * 0.088, hip, 0]);
    if (isSeated) {
      limb(leg, trousers, [[0, -0.01, 0], [side * 0.02, 0.005, 0.2], [side * 0.035, 0, 0.38], [side * 0.036, -0.05, 0.435], [side * 0.036, -0.24, 0.42], [side * 0.036, -0.46, 0.38]], [0.09, 0.083, 0.068, 0.064, 0.056, 0.057]);
      addBoot(leg, m, [side * 0.036, -0.55, 0.375]);
      return { leg, shin: null };
    }
    // Standing at ease: feet turned out a little, the weight on one leg
    if (!isWalking) leg.rotation.set(side > 0 ? -0.1 : 0.03, side * 0.2, side * 0.03);
    limb(leg, trousers, [[0, 0, 0], [0, -0.2, 0.008], [0, KNEE, 0.01]], [0.088, 0.078, 0.06]);
    const shin = put(leg, isWalking ? moving(new Group()) : new Group(), [0, KNEE, 0.01]);
    limb(shin, trousers, [[0, 0, 0], [0, -0.15, -0.012], [0, -0.41, -0.01]], [0.06, 0.06, 0.056]);
    addBoot(shin, m, [0, -0.48, -0.01]);
    return { leg, shin };
  });

  const body = put(group, moving(new Group()), [0, hip, 0]);
  shape(body, trousers, PELVIS);
  shape(body, m.rubber, PELVIS, 0.075, 0.108, 0.005);
  shape(body, vest, TORSO);
  for (const y of [0.17, 0.29]) shape(body, m.lampStrip, TORSO, y, y + 0.04, 0.004);
  for (const side of [1, -1] as const) for (const x of [-0.095, 0.095]) tape(body, m.lampStrip, x, 0.04, 0.33, 0.5, side);
  tape(body, m.dark, 0, 0.01, 0.08, 0.53, 1);
  limb(body, shirt, [[0, 0.53, -0.01], [0, 0.585, -0.004]], [0.076, 0.062], 20);
  limb(body, skin, [[0, 0.55, -0.006], [0, 0.66, 0.006]], [0.052, 0.05]);

  const arms = [-1, 1].map((side) => {
    const arm = put(body, moving(new Group()), [side * 0.198, 0.468, -0.004]);
    const [elbow, wrist]: Point[] = isSeated
      ? [[side * 0.05, -0.27, 0.07], [-side * 0.075, -0.235, 0.3]]
      : hasTablet
        ? [[side * 0.05, -0.27, 0.03], [-side * 0.05, -0.235, 0.265]]
        : [[side * 0.05, -0.28, -0.02], [side * 0.04, -0.52, 0.06]];
    const between = (t: number): Point => [elbow[0] + (wrist[0] - elbow[0]) * t, elbow[1] + (wrist[1] - elbow[1]) * t, elbow[2] + (wrist[2] - elbow[2]) * t];
    limb(arm, shirt, [[0, 0, 0], [side * 0.03, -0.13, 0], elbow, between(0.5), between(0.94)], [0.064, 0.057, 0.049, 0.045, 0.037]);
    addHand(arm, skin, wrist, elbow, side);
    return arm;
  });
  if (hasTablet) {
    const tablet = put(body, new Group(), [0, 0.262, 0.385], [-0.8, 0, 0]);
    box(tablet, m.rubber, [0.29, 0.21, 0.014], [0, 0, 0], undefined, 0.006);
    box(tablet, m.lampScreen, [0.265, 0.185, 0.004], [0, 0, 0.008], undefined, 0);
    for (const [x, h] of [[-0.08, 0.06], [-0.03, 0.11], [0.02, 0.08], [0.07, 0.13]]) box(tablet, m.lampGreen, [0.032, h, 0.003], [x, -0.075 + h / 2, 0.012], undefined, 0);
  }
  const head = put(body, createHead(m, look, isSeated), [0, 0.752, 0.008]);

  return {
    group,
    /** Small natural movements; `stride` (0 to 1) is how much a walking person is walking. */
    update(t: number, stride = 0) {
      const phase = t * 4.4;
      if (isWalking) {
        legs.forEach(({ leg, shin }, i) => {
          const step = phase + i * Math.PI;
          leg.rotation.x = -Math.sin(step) * 0.36 * stride;
          if (shin) shin.rotation.x = (0.06 + Math.max(Math.cos(step), 0) * 0.85) * stride; // the knee bends while the leg swings forward
        });
        body.position.y = hip - (1 - Math.abs(Math.cos(phase))) * 0.03 * stride;
      }
      body.rotation.set((isSeated ? 0.05 : 0.015) + Math.sin(t * 1.4) * 0.01 + stride * 0.03, Math.sin(phase) * 0.07 * stride + Math.sin(t * 0.31) * 0.03, 0);
      // Mostly on the screen in front of them, now and then a look around
      const glance = Math.sin(t * 0.37) ** 3;
      head.rotation.set(hasTablet ? 0.38 - Math.abs(glance) * 0.36 : 0.04 + Math.sin(t * 0.9) * 0.03, glance * 0.65, Math.sin(t * 0.6) * 0.03);
      if (isSeated) arms.forEach((arm, i) => (arm.rotation.x = Math.max(Math.sin(t * 7 + i * 2), 0) * -0.03));
      else if (hasTablet) arms[1].rotation.x = Math.max(Math.sin(t * 2.2), 0) * -0.05;
    },
  };
}

export type Person = ReturnType<typeof createPerson>;

/* Control desk: two workplaces that open towards the viewer, each with an operator, two monitors and a PC */
export function createControlDesk(m: Materials, looks: [Look, Look], screens: Material[]) {
  const group = new Group();
  const operators = looks.map((look, i) => {
    const side = i ? 1 : -1;
    const place = put(group, new Group(), [side * 1.1, 0, 0], [0, -side * 0.36, 0]);
    box(place, m.dark, [2.16, 0.045, 0.8], [0, 0.735, 0], undefined, 0.015);
    box(place, m.lampGreen, [2.1, 0.012, 0.012], [0, 0.735, 0.402], undefined, 0);
    for (const x of [-1, 1]) box(place, m.grey, [0.05, 0.71, 0.66], [x, 0.355, 0], undefined, 0.01);
    box(place, m.grey, [1.96, 0.4, 0.02], [0, 0.5, -0.32], undefined, 0);
    [-0.45, 0.45].forEach((x, k) => {
      const monitor = put(place, new Group(), [x, 1.09, -0.2], [-0.05, -x * 0.42, 0]);
      box(monitor, m.rubber, [0.86, 0.46, 0.03], [0, 0, 0], undefined, 0.01);
      put(monitor, moving(new Mesh(new PlaneGeometry(0.83, 0.42), screens[k % screens.length])), [0, 0, 0.018]);
      cylinder(monitor, m.grey, 0.022, 0.2, [0, -0.25, -0.03], "y", 10);
      box(monitor, m.grey, [0.26, 0.014, 0.18], [0, -0.325, 0], undefined, 0);
    });
    box(place, m.rubber, [0.44, 0.018, 0.14], [0, 0.767, 0.19], undefined, 0);
    ball(place, m.rubber, [0.31, 0.768, 0.2], [0.03, 0.018, 0.05]);
    cylinder(place, m.white, 0.038, 0.09, [-side * 0.62, 0.803, 0.16], "y", 18);
    box(place, m.dark, [0.19, 0.42, 0.42], [side * 0.8, 0.23, 0.02]);
    box(place, m.lampBlue, [0.02, 0.26, 0.006], [side * 0.8, 0.24, 0.232], undefined, 0);

    // Office chair: five feet, gas spring, seat, low back and armrests
    const chair = put(place, new Group(), [0, 0, 0.66]);
    for (let k = 0; k < 5; k++) {
      const angle = (k / 5) * Math.PI * 2 + 0.3;
      const foot: Point = [Math.sin(angle) * 0.29, 0.07, Math.cos(angle) * 0.29];
      limb(chair, m.dark, [[0, 0.1, 0], foot], [0.026, 0.018], 8);
      ball(chair, m.rubber, [foot[0], 0.03, foot[2]], [0.028, 0.03, 0.028]);
    }
    cylinder(chair, m.steel, 0.026, 0.32, [0, 0.25, 0], "y", 12);
    box(chair, m.dark, [0.5, 0.08, 0.48], [0, 0.44, -0.02], undefined, 0.035);
    box(chair, m.dark, [0.05, 0.3, 0.03], [0, 0.56, 0.235], undefined, 0.01);
    box(chair, m.dark, [0.42, 0.26, 0.05], [0, 0.78, 0.2], [0.08, 0, 0], 0.024);

    const operator = createPerson(m, look, "seated");
    put(place, operator.group, [0, 0, 0.64], [0, Math.PI, 0]);
    return operator;
  });
  return {
    group,
    update(t: number) {
      operators.forEach((operator, i) => operator.update(t + i * 5.7));
    },
  };
}
