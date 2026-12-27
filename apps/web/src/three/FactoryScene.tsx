import { useEffect, useRef, useState } from "react";
import { motion, type MotionValue } from "framer-motion";
import { ChartSpline, CloudOff, Copy, LockKeyhole, QrCode, ShieldAlert, Wrench } from "lucide-react";
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  Box3,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  Sprite,
  Vector3,
  type Texture,
  WebGLRenderer,
} from "three";
import { createDataFlow, createLabel, createSignal, createTag, createTraceTag, type Reading } from "./plant/dataFlow";
import { AI, CLOUD, createCnc, createCompressor, createEdge, createHandlingCell, createHub, createProcessSkid, createQrMaterial, createScanGate, createTransformer, createVehicle, createWelder, DATA_CENTRE, LANE_X, LAP_S } from "./plant/machines";
import { createControlDesk, createPerson, type Look, type Person } from "./plant/people";
import { bake, bentPath, box, createMaterials, type Machine, smooth } from "./plant/parts";
import { createDashboard } from "./plant/dashboard";
import { createFinale } from "./plant/finale";
import { createSpcChart } from "./plant/spc";
import { createShield, createTwin } from "./plant/hologram";
import { createLighting } from "./plant/lighting";
import { advance, cueOf, intruderAt, isOffline, keptAt, measurementsAt, PATIENCE_S, phaseAt, type Phase, type Signal, signalAt, type StoryName, storyNames, technicianGoal, TRAIL, twinAt, workerGoal } from "./plant/story";
import { createWalk, isInZone, rounds, ZONE } from "./plant/walk";
import { createCoolingTower, createFurnace, createPress, createSilos } from "./plant/utilities";
import { loadEnvironment } from "./environment";
import environmentUrl from "./environment.webp";
import { cssColor, onThemeChange } from "./support";
import { useContent } from "../data/useContent";
import { focusRing, focusRingOnAccent } from "../styles/focusRing";

const SLOW_FRAME_MS = 40;
const TAG_REFRESH_S = 0.6;
const SPARKS = 46;
const PERSON_SIZE = 1.3;
const [SKID, CNC, ROBOT, COMPRESSOR] = [0, 1, 2, 3]; // machines with a part in the stories, by their place in `plans`
const HOTSPOTS_UNTIL = 0.07; // of the scrolling; from there on the machines move away from their buttons
const DESK_DEPTH = 1.5; // from the middle of the control desk to the back of its chairs

// Rows of machines (the outer two only fit on wide screens), placed so they surround the name: beside it on wide screens, above and
// below it on phones. The camera starts raised; scrolling flies it down the aisle to the hub.
// The rows of WIDE were searched for by computer: no machine or tag covers another at common window sizes.
type Row = { x: number; z: number; grow?: number }; // `grow` makes up for the distance
const WIDE = { from: new Vector3(0, 14.5, 18), at: new Vector3(0, 2, -5.6), fov: 55, rows: [{ x: 12.6, z: 5 }, { x: 17, z: -7 }, { x: 29.2, z: -27, grow: 1.12 }, { x: 24.9, z: -7.7 }, { x: 46.5, z: -37.7, grow: 1.35 }] as Row[], hubZ: -45, edge: { x: 17, z: -29 }, stranger: { x: -7.6, z: -33.5 }, twin: { x: 8.2, y: 2.6, z: 3.4, size: 0.5 }, fog: [48, 135], size: 0.91 };
const TALL = { from: new Vector3(0, 17, 25), at: new Vector3(0, -1.6, -5), fov: 68, rows: [{ x: 3.05, z: 13.3, grow: 0.94 }, { x: 9.5, z: -17 }, { x: 13, z: -38 }] as Row[], hubZ: -52, edge: { x: 6, z: -37 }, stranger: { x: 0, z: -40 }, twin: { x: 0.2, y: 3.4, z: 13, size: 0.34 }, fog: [50, 140], size: 0.76 };

const DIVE_END = 0.62; // of the scrolling: the camera has arrived, the rest belongs to the finale
// The plant wakes up when it appears: machine by machine, then the data draws its way to the AI and back
const WAKE = { machine: (i: number) => 0.3 + i * 0.16, edge: 1.5, centre: 1.9, cloud: 2.3, ai: 2.7, back: 3 };

/** Where a machine is on the screen, in pixels of the scene. */
export type Spot = { left: number; top: number; width: number; height: number };
/** How the page and the running scene talk to each other without rebuilding anything. */
type Link = {
  marked: number;
  /** The visitor's answer to the AI's advice */
  isApproved: boolean;
  /** The story the visitor wants to see now */
  wanted: StoryName | null;
  onPhase: (phase: Phase) => void;
  onLayout: (spots: Spot[]) => void;
  onExplore: (canExplore: boolean) => void;
};

// Lets the floor dissolve into the page instead of ending in a hard horizon.
function fadeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(128, 128, 30, 128, 128, 88);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(1, "#000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  return new CanvasTexture(canvas);
}

/* Builds the plant in small steps: every `yield` is a point where the page may draw a frame or react
   to the visitor first (a yielded promise is waited for). Returns the clean-up. */
function* buildFactory(renderer: WebGLRenderer, environment: Texture, container: HTMLElement, getProgress: () => number, link: Link, onReady: () => void, onSlow: () => void): Generator<Promise<unknown> | undefined, () => void> {
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const layout = container.clientWidth < container.clientHeight ? TALL : WIDE;
  const { rows, hubZ } = layout;
  const end = { from: new Vector3(0, 4.2, hubZ + (layout === WIDE ? 24 : 38)), at: new Vector3(0, 6, hubZ) };
  const fog = new Fog(0x000000, ...(layout.fog as [number, number]));
  scene.fog = fog;
  const camera = new PerspectiveCamera(55, 1, 0.5, 160);

  // Soft studio reflections: what makes steel and paint look like steel and paint
  scene.environment = environment;

  const sky = new HemisphereLight("#dfeaff", "#20262b", 1);
  const sun = new DirectionalLight("#fff4e4", 2);
  sun.position.set(-12, 24, 14);
  sun.target.position.set(0, 0, -8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 32, bottom: -32, near: 2, far: 90 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  const hubLight = new PointLight("#34d399", 60, 26);
  hubLight.position.set(AI.x, AI.y - 3, hubZ + 2);
  const arcLight = new PointLight("#a9d4ff", 0, 9);
  scene.add(sky, sun, sun.target, hubLight, arcLight);

  // Floor: concrete, a fine grid, raised machine pads and yellow aisle lines
  const materials = createMaterials();
  const concrete = new MeshStandardMaterial({ roughness: 0.75, metalness: 0.1, transparent: true, alphaMap: fadeTexture() });
  const pad = new MeshStandardMaterial({ roughness: 0.7, metalness: 0.1 });
  const aisle = new MeshStandardMaterial({ color: "#b8901f", roughness: 0.8 });
  const floor = new Mesh(new PlaneGeometry(230, 230), concrete);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = hubZ / 2;
  floor.receiveShadow = true;
  floor.renderOrder = -1; // before every data line, also those further away than its middle
  scene.add(floor);
  const grid: number[] = [];
  for (let x = -72; x <= 72; x += 3) grid.push(x, 0.01, 24, x, 0.01, hubZ - 9);
  for (let z = 24; z >= hubZ - 9; z -= 3) grid.push(-72, 0.01, z, 72, 0.01, z);
  const gridGeometry = new BufferGeometry();
  gridGeometry.setAttribute("position", new BufferAttribute(new Float32Array(grid), 3));
  const gridLines = new LineBasicMaterial({ transparent: true });
  scene.add(new LineSegments(gridGeometry, gridLines));

  const qr = createQrMaterial();
  const spark = { at: null as Vector3 | null };
  const skid = createProcessSkid(materials);
  const plans: { build: () => Machine; sector: { en: string; tr: string }; side: number; row: number; turn: number; readings: Reading[] }[] = [
    { build: () => skid, sector: { en: "Chemicals & pharma", tr: "Kimya ve ilaç" }, side: -1, row: 0, turn: 0.42, readings: [{ letters: "FT", loop: "101", unit: "m³/h", base: 42.5, swing: 1.8, digits: 1 }, { letters: "PT", loop: "102", unit: "bar", base: 3.8, swing: 0.2, digits: 1 }, { letters: "TT", loop: "103", unit: "°C", base: 61, swing: 1.5, digits: 0 }, { letters: "LT", loop: "104", unit: "%", base: 72, swing: 6, digits: 0 }] },
    { build: () => createCnc(materials), sector: { en: "Machining", tr: "Talaşlı imalat" }, side: 1, row: 0, turn: -0.42, // Overall health first; spindle speed is only one signal of many
      readings: [{ letters: "OEE", loop: "201", unit: "%", base: 84, swing: 1.4, digits: 0 }, { letters: "QT", loop: "202", unit: { en: "parts", tr: "parça" }, base: 128, swing: 0, digits: 0 }, { letters: "JT", loop: "203", unit: "kW", base: 11.4, swing: 0.9, digits: 1 }, { letters: "VT", loop: "204", unit: "mm/s", base: 1.2, swing: 0.2, digits: 1 }, { letters: "KT", loop: "205", unit: { en: "% tool life", tr: "% takım" }, base: 76, swing: 0, digits: 0 }, { letters: "ST", loop: "206", unit: "rpm", base: 8400, swing: 60, digits: 0 }] },
    { build: () => createWelder(materials, (at) => (spark.at = at)), sector: { en: "Automotive", tr: "Otomotiv" }, side: -1, row: 1, turn: 0.25, readings: [{ letters: "IT", loop: "301", unit: "A", base: 182, swing: 7, digits: 0 }, { letters: "ET", loop: "302", unit: "V", base: 24.5, swing: 0.6, digits: 1 }, { letters: "FT", loop: "303", unit: "l/min", base: 14.2, swing: 0.4, digits: 1 }, { letters: "TT", loop: "304", unit: "°C", base: 47, swing: 2, digits: 0 }] },
    { build: () => createCompressor(materials), sector: { en: "Packaging", tr: "Ambalaj" }, side: 1, row: 1, turn: -0.35, readings: [{ letters: "VT", loop: "401", unit: "mm/s", base: 2.1, swing: 0.3, digits: 1 }, { letters: "PT", loop: "402", unit: "bar", base: 7.2, swing: 0.3, digits: 1 }, { letters: "TT", loop: "403", unit: "°C", base: 82, swing: 2, digits: 0 }, { letters: "JT", loop: "404", unit: "kW", base: 37, swing: 2, digits: 0 }] },
    { build: () => createTransformer(materials), sector: { en: "Energy", tr: "Enerji" }, side: -1, row: 2, turn: 0.35, readings: [{ letters: "TT", loop: "501", unit: "°C", base: 64, swing: 2, digits: 0 }, { letters: "ET", loop: "502", unit: "kV", base: 34.5, swing: 0.2, digits: 1 }, { letters: "JT", loop: "503", unit: "MW", base: 1.62, swing: 0.07, digits: 2 }, { letters: "LT", loop: "504", unit: "%", base: 91, swing: 1, digits: 0 }] },
    { build: () => createHandlingCell(materials, qr), sector: { en: "Logistics", tr: "Lojistik" }, side: 1, row: 2, turn: -0.35, readings: [{ letters: "WT", loop: "601", unit: "kg", base: 12.4, swing: 0.5, digits: 1 }, { letters: "ST", loop: "602", unit: "m/s", base: 1.4, swing: 0.2, digits: 1 }, { letters: "JT", loop: "603", unit: "kW", base: 2.3, swing: 0.3, digits: 1 }, { letters: "PT", loop: "604", unit: "bar", base: -0.6, swing: 0.05, digits: 2 }] },
    ...(layout === WIDE
      ? [
          { build: () => createPress(materials), sector: { en: "Metal forming", tr: "Metal şekillendirme" }, side: -1, row: 3, turn: 0.5, readings: [{ letters: "WT", loop: "701", unit: "t", base: 160, swing: 6, digits: 0 }, { letters: "PT", loop: "702", unit: "bar", base: 210, swing: 8, digits: 0 }, { letters: "TT", loop: "703", unit: "°C", base: 46, swing: 1, digits: 0 }, { letters: "JT", loop: "704", unit: "kW", base: 22, swing: 2, digits: 0 }] },
          { build: () => createFurnace(materials), sector: { en: "Steel & foundry", tr: "Çelik ve döküm" }, side: 1, row: 3, turn: -0.5, readings: [{ letters: "TT", loop: "801", unit: "°C", base: 862, swing: 5, digits: 0 }, { letters: "FT", loop: "802", unit: "m³/h", base: 38.4, swing: 1.2, digits: 1 }, { letters: "AT", loop: "803", unit: "% O₂", base: 3.2, swing: 0.2, digits: 1 }, { letters: "PT", loop: "804", unit: "mbar", base: 24, swing: 1, digits: 0 }] },
          { build: () => createSilos(materials), sector: { en: "Food & agriculture", tr: "Gıda ve tarım" }, side: -1, row: 4, turn: 0.4, readings: [{ letters: "LT", loop: "901", unit: "%", base: 68, swing: 4, digits: 0 }, { letters: "WT", loop: "902", unit: "t", base: 41.5, swing: 1.5, digits: 1 }, { letters: "TT", loop: "903", unit: "°C", base: 23, swing: 0.6, digits: 0 }] },
          { build: () => createCoolingTower(materials), sector: { en: "Petrochemicals", tr: "Petrokimya" }, side: 1, row: 4, turn: -0.4, readings: [{ letters: "TT", loop: "951", unit: "°C", base: 24.6, swing: 0.6, digits: 1 }, { letters: "FT", loop: "952", unit: "m³/h", base: 118, swing: 4, digits: 0 }, { letters: "ST", loop: "953", unit: "rpm", base: 740, swing: 12, digits: 0 }] },
        ]
      : []),
  ];
  const placed: (Omit<(typeof plans)[number], "build"> & { machine: Machine })[] = [];
  for (const { build, ...plan } of plans) {
    placed.push({ ...plan, machine: build() });
    yield;
  }
  // The graphics card can already prepare the shaders while the rest is being built. All lights must be
  // in the scene by now (the furnace brings one): their number is part of every shader.
  scene.add(...placed.map(({ machine }) => machine.group));
  void renderer.compileAsync(scene, camera);
  yield;
  // Pallets on the move; the gates read their labels, which is where traceability starts
  const loads = ["crate", "cartons", "drums"] as const;
  const vehicles = loads.map((load, i) => ({ ...createVehicle(materials, qr, 0.08 + i / 3, load), number: 481 + i, wasInGate: false, trace: createTraceTag(0.95), parked: null as { ride: number; until: number } | null, aside: 0 }));
  const gates = [-1, 1].map((side) => {
    const gate = createScanGate(materials);
    gate.group.position.x = side * LANE_X;
    return { ...gate, side };
  });
  yield;
  // People: operators at the machines, engineers with tablets, one of them on a round
  const { vestOrange, vestLime, navy, denim, shirtBlue, shirtGrey, skinLight, skinTan, hairDark, hairBrown, white, yellow, blue } = materials;
  const engineer: Look = { vest: vestLime, shirt: shirtBlue, helmet: white, skin: skinLight, hair: hairBrown, trousers: navy };
  const operator: Look = { vest: vestOrange, shirt: shirtGrey, helmet: yellow, skin: skinTan, hair: hairDark, trousers: denim };
  const technician: Look = { vest: vestOrange, shirt: navy, helmet: blue, skin: skinLight, hair: hairDark, trousers: navy, hasTiedHair: true };
  const people: Person[] = [];
  const stand = (machine: number, look: Look, at: [number, number, number], turn: number, hasTablet: boolean) => {
    const person = createPerson(materials, look, hasTablet ? "tablet" : "standing");
    person.group.position.set(...at);
    person.group.rotation.y = turn;
    person.group.scale.setScalar(PERSON_SIZE);
    placed[machine]?.machine.group.add(person.group);
    people.push(person);
  };
  stand(0, engineer, [3.25, 0, 1.75], -0.7, true);
  stand(1, operator, [3.1, 0, 2.5], -2.5, true);
  yield;
  // The one at the robot walks into its zone in the safety story
  const worker = createPerson(materials, technician, "walking");
  worker.group.scale.setScalar(PERSON_SIZE);
  placed[ROBOT].machine.group.add(worker.group);
  if (layout === TALL) stand(3, engineer, [-2.6, 0, 1.6], 1.2, true); // elsewhere the walking technician comes by
  yield;
  stand(6, operator, [2.5, 0, 2], -2.7, false);
  stand(7, technician, [-2.4, 0, 2.6], 2.3, true);
  const walker = createPerson(materials, engineer, "walking");
  walker.group.scale.setScalar(PERSON_SIZE);
  yield;
  const edges = [-1, 1].map((side) => {
    const { group } = createEdge(materials);
    group.position.set(side * layout.edge.x, 0, layout.edge.z);
    group.rotation.y = -side * 0.3;
    if (layout === TALL) group.scale.setScalar(0.8);
    scene.add(group);
    return group;
  });
  const hub = createHub(materials);
  hub.group.position.z = hubZ;
  // Wall screens on both sides of the data centre
  const dashboards = (layout === WIDE ? (["production", "energy"] as const) : []).map((kind, i) => {
    const dashboard = createDashboard(materials, kind);
    const side = i ? 1 : -1;
    dashboard.group.position.set(side * 16, 0, hubZ - 1);
    dashboard.group.rotation.y = -side * 0.22;
    scene.add(dashboard.group);
    return dashboard;
  });
  scene.add(hub.group);
  if (layout === WIDE) scene.add(...gates.map(({ group }) => group), ...vehicles.flatMap(({ group, trace }) => [group, trace.sprite]), walker.group);

  const desk = layout === WIDE ? createControlDesk(materials, [{ ...operator, helmet: undefined }, { ...engineer, helmet: undefined, hasTiedHair: true }], dashboards.map(({ screen }) => screen)) : null;
  if (desk) {
    desk.group.scale.setScalar(1.42);
    scene.add(desk.group);
  }
  yield;
  // Glowing frames on the floor: around the machine the visitor points at, and around those in a story
  const markers = [0, ...TRAIL].map(() => {
    const material = new MeshBasicMaterial({ transparent: true, toneMapped: false });
    const group = new Group();
    for (const z of [-2.75, 2.75]) box(group, material, [8.1, 0.05, 0.14], [0, 0.1, z], undefined, 0);
    for (const x of [-3.98, 3.98]) box(group, material, [0.14, 0.05, 5.36], [x, 0.1, 0], undefined, 0);
    scene.add(group);
    return { group, material };
  });
  const [pointer, ...frames] = markers;
  const floorParts: Mesh[] = [];
  const spots = placed.map(({ side, row }) => ({ x: side * rows[row].x, z: rows[row].z, size: layout.size * (rows[row].grow ?? 1) }));
  placed.forEach(({ machine, turn }, i) => {
    const { x, z, size } = spots[i];
    machine.group.position.set(x, 0.08, z);
    machine.group.rotation.y = turn;
    machine.group.scale.setScalar(size);
    floorParts.push(box(scene, pad, [7.6 * size, 0.08, 5.2 * size], [x, 0.04, z], [0, turn, 0], 0));
  });
  if (layout === WIDE) for (const side of [-3.4, 3.4]) floorParts.push(box(scene, aisle, [0.1, 0.02, 40], [side, 0.02, -8], undefined, 0));
  for (const mesh of floorParts) mesh.receiveShadow = true;
  const groups = [...placed.map(({ machine }) => machine.group), ...vehicles.map(({ group }) => group), ...gates.map(({ group }) => group), walker.group, ...(desk ? [desk.group] : []), hub.group, ...dashboards.map(({ group }) => group), ...edges, ...markers.map(({ group }) => group)] as Group[];
  for (const group of groups) {
    bake(group);
    yield;
  }

  const zone = new Mesh(new PlaneGeometry(ZONE.right - ZONE.left, ZONE.front - ZONE.back), new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  zone.rotation.x = -Math.PI / 2;
  zone.position.set((ZONE.left + ZONE.right) / 2, 0.03, (ZONE.front + ZONE.back) / 2);
  placed[ROBOT].machine.group.add(zone);
  // What only the later stories need joins the scene once the visitor sees it: it would make the start a second longer
  const late = new Group();
  const twin = createTwin(placed[CNC].machine.group, people.map(({ group }) => group));
  twin.group.rotation.order = "YXZ";
  // The stranger of the security story: a small box with two antennas and a red light
  const stranger = new Group();
  const strangerSize = layout === WIDE ? 1.7 : 1.5;
  box(stranger, materials.orange, [1.9, 0.5, 1.3], [0, 0.3, 0], undefined, 0.08);
  for (const x of [-0.7, 0.7]) box(stranger, materials.dark, [0.08, 1.3, 0.08], [x, 1.1, -0.5], undefined, 0);
  const strangerLamp = new MeshBasicMaterial({ toneMapped: false });
  box(stranger, strangerLamp, [1.5, 0.14, 0.04], [0, 0.34, 0.66], undefined, 0);
  stranger.position.set(layout.stranger.x, 0, layout.stranger.z);
  const shield = createShield(layout === WIDE ? 4.6 : 3.8);
  shield.mesh.position.copy(edges[0].position);
  late.add(twin.group, stranger, shield.mesh);
  const lighting = createLighting(materials, placed.map(({ side, turn }, i) => ({ ...spots[i], side, turn })), vehicles.map(({ group }) => group));
  const finale = createFinale(dashboards.map(({ screen }) => screen));
  finale.group.position.z = hubZ;
  scene.add(lighting.group, finale.group);
  yield;
  for (const { group } of markers) for (const part of group.children) part.castShadow = part.receiveShadow = false;
  const mark = ({ group }: (typeof markers)[number], machine: number) => {
    group.visible = machine >= 0;
    if (!group.visible) return;
    group.position.copy(placed[machine].machine.group.position);
    group.rotation.y = placed[machine].turn;
    group.scale.setScalar(spots[machine].size);
  };

  // Data (green) goes from each machine to the edge gateway on its side, then to the data centre, the
  // cloud and the AI. The AI's answer (blue) comes back to the data centre and is shown to the operators
  // at the desk; with their approval it returns through the edge to the machine. So every link is two-way.
  const [centre, cloud, ai] = [DATA_CENTRE, CLOUD, AI].map((stop) => stop.clone().add(hub.group.position));
  const labels = [
    { texts: { en: "Data center", tr: "Veri merkezi" }, at: centre, drop: -1.4 },
    { texts: { en: "Cloud", tr: "Bulut" }, at: cloud, drop: 2.6 },
    { texts: { en: "AI", tr: "Yapay zeka" }, at: ai, drop: 3 },
    ...edges.map(({ position }) => ({ texts: { en: "Edge", tr: "Edge" }, at: position, drop: layout === WIDE ? -5.5 : -4.6 })),
  ].map(({ texts, at, drop }) => {
    const label = createLabel(texts, at.distanceTo(layout.from) * 0.046);
    label.sprite.position.set(at.x, at.y - drop, at.z + 0.5);
    scene.add(label.sprite);
    return label;
  });
  const strangerLabel = createLabel({ en: "Unauthorized device", tr: "Yetkisiz cihaz" }, stranger.position.distanceTo(layout.from) * 0.046);
  strangerLabel.sprite.position.copy(stranger.position).add(new Vector3(0, layout === WIDE ? 3.7 : -1.9, 0));
  strangerLabel.sprite.material.depthTest = false; // on phones it hangs lower than the floor
  late.add(strangerLabel.sprite);
  const deskTexts = { en: "Operator approval", tr: "Operatör onayı" };
  const deskLabel = createLabel(deskTexts, 0.62);
  deskLabel.sprite.visible = Boolean(desk);
  scene.add(deskLabel.sprite);
  const tags = placed.map(({ machine, sector, readings }) => {
    const at = machine.group.localToWorld(machine.tagAt.clone());
    const tag = createTag(sector, readings, at.distanceTo(layout.from) * 0.052, layout === WIDE ? 1.2 : 1);
    tag.sprite.position.copy(at);
    scene.add(tag.sprite);
    return tag;
  });
  // Stands to the right of the process skid's tag
  const spc = createSpcChart(tags[SKID].sprite.scale.x / 3 * (layout === WIDE ? 1.55 : 1.3));
  scene.add(spc.sprite);
  yield;
  // Each row takes its own way so the lines pass between the machines, not across them
  const ways: [number, number, number][][] =
    layout === WIDE
      ? [
          [[15.5, 4.5, -13]],
          [[18.5, 7.5, -19]],
          [[23, 8.5, -29]],
          [[23.5, 9, -20]],
          [[32, 12, -36]],
        ]
      : [
          [[5.7, 4, -14]],
          [[8.4, 7, -28]],
          [[9.5, 7, -38]],
        ];
  const wayTo = (row: number, side: number) => ways[row].map(([x, y, z]) => new Vector3(x * side, y, z));
  const hop = (from: Vector3, to: Vector3, lift: number) => new CatmullRomCurve3([from, from.clone().lerp(to, 0.5).add(new Vector3(0, lift, 0)), to]);
  const gateway = (x: number) => edges[x < 0 ? 0 : 1].position.clone().setY(3.2);
  const trunk = ({ position: { x, z } }: Group, lift: number) => [new Vector3(x, 3.2 + lift, z), new Vector3(x * 0.55, 0.9 + lift * 1.3, z + (hubZ - z) * 0.5), centre.clone()];
  const flow = createDataFlow([
    { curve: hop(centre, cloud, 0.8), kind: "data", radius: 0.075, pulses: 3, speed: 0.8, startAt: WAKE.centre, isBeyondEdge: true },
    { curve: hop(cloud, ai, 1.8), kind: "data", radius: 0.075, pulses: 4, speed: 0.8, startAt: WAKE.cloud, isBeyondEdge: true },
    { curve: hop(ai, centre, 0.8), kind: "command", radius: 0.075, pulses: 3, speed: 0.8, startAt: WAKE.ai, isBeyondEdge: true },
    ...tags.map(({ sprite: { position: from } }, i) => ({
      curve: new CatmullRomCurve3([from.clone(), ...wayTo(Math.floor(i / 2), Math.sign(from.x)), gateway(from.x)]),
      kind: "data" as const,
      radius: 0.05,
      pulses: 5,
      speed: 0.55 + (i % 3) * 0.08,
      startAt: WAKE.machine(i) + 0.2,
    })),
    ...edges.map((edge) => ({ curve: new CatmullRomCurve3(trunk(edge, 0)), kind: "data" as const, radius: 0.13, pulses: 4, speed: 1.1, isMain: true, startAt: WAKE.edge, isBeyondEdge: true })),
    ...edges.map((edge) => ({ curve: new CatmullRomCurve3(trunk(edge, 1).reverse()), kind: "command" as const, radius: 0.13, pulses: 3, speed: 0.8, isMain: true, startAt: WAKE.back, isBeyondEdge: true })),
    ...tags.map(({ sprite: { position: to } }, i) => {
      const side = Math.sign(to.x);
      const apart = new Vector3(-side * (layout === WIDE ? 1.5 : 0.8), -0.5, 0).multiplyScalar(to.distanceTo(layout.from) / 40);
      const way = [gateway(to.x), ...wayTo(Math.floor(i / 2), side).reverse().map((point) => point.add(apart)), to.clone().add(apart.setY(-0.9))];
      return { curve: new CatmullRomCurve3(way), kind: "command" as const, radius: 0.05, pulses: 3, speed: 0.5 + (i % 3) * 0.06, startAt: WAKE.back + 0.5 };
    }),
    ...(desk
      ? [
          { curve: bentPath([[-1.1, 0.06, hubZ + 5], [-1.1, 0.06, 6]]), kind: "command" as const, radius: 0.05, pulses: 5, speed: 0.6, startAt: WAKE.back, isBeyondEdge: true },
          { curve: bentPath([[1.1, 0.06, 6], [1.1, 0.06, hubZ + 5]]), kind: "data" as const, radius: 0.05, pulses: 5, speed: 0.6, startAt: WAKE.back, isBeyondEdge: true },
        ]
      : []),
  ]);
  scene.add(flow.group);
  // The stories' signals follow those same lines, in the order they were just given
  const count = tags.length;
  const [toDesk, fromDesk] = [7 + 2 * count, 8 + 2 * count];
  const advice = createSignal([2, ...(desk ? [toDesk] : [])].map(flow.pathOf), "--color-info");
  type Signals = ReturnType<typeof createSignal>[];
  const sideOf = (machine: number) => (placed[machine].side < 0 ? 0 : 1);
  const reportOf = (machine: number): Signals => [createSignal([3 + machine, 3 + count + sideOf(machine), 0, 1].map(flow.pathOf), "--color-danger")];
  const approvalOf = (machine: number) => ({
    report: reportOf(machine),
    advice: [advice],
    decision: [createSignal([...(desk ? [fromDesk] : []), 5 + count + sideOf(machine), 7 + count + machine].map(flow.pathOf), "--color-info")],
  });
  const from = stranger.position.clone().setY(1.2);
  const toShield = shield.mesh.position.clone().setY(1.6);
  toShield.add(from.clone().sub(toShield).setLength(layout === WIDE ? 4.3 : 3.5));
  const storySignals: Record<StoryName, Partial<Record<Signal, Signals>>> = {
    quality: approvalOf(SKID),
    repair: approvalOf(COMPRESSOR),
    safety: { report: reportOf(ROBOT) },
    trace: {
      trail: [createSignal(TRAIL.slice(1).map((machine, i) => {
        const [from, to] = [TRAIL[i], machine].map((stop) => tags[stop].sprite.position);
        return hop(from, to, 1.5).getSpacedPoints(80);
      }), "--color-warning")],
    },
    outage: { backlog: [0, 1].map((side) => createSignal([3 + count + side, 0, 1].map(flow.pathOf), "--color-accent")) },
    cyber: { attack: [createSignal([hop(from, toShield, 1.4).getSpacedPoints(80)], "--color-danger")], report: [createSignal([3 + count, 0, 1].map(flow.pathOf), "--color-info")] },
    twin: approvalOf(CNC),
  };
  yield;
  const signals = [...new Set(Object.values(storySignals).flatMap((own) => Object.values(own).flat()))];
  const first = [...Object.values(storySignals.quality), ...Object.values(storySignals.repair)].flat();
  for (const signal of signals) (first.includes(signal) ? scene : late).add(signal.group);
  yield;
  // Liquid moving through the process skid's pipes
  const liquid = createDataFlow(skid.flows.map((points) => ({ curve: bentPath(points), kind: "command" as const, radius: 0.112, pulses: 3, speed: 0.9 })), 0.45);
  skid.group.add(liquid.group);

  // Welding sparks: each flies its own small arc from the torch
  const sparkPositions = new Float32Array(SPARKS * 3);
  const sparkGeometry = new BufferGeometry();
  sparkGeometry.setAttribute("position", new BufferAttribute(sparkPositions, 3));
  const sparkMaterial = new PointsMaterial({ color: "#ffd9a0", size: 0.09, transparent: true, depthWrite: false });
  const sparks = new Points(sparkGeometry, sparkMaterial);
  sparks.frustumCulled = false;
  scene.add(sparks);

  let time = 0;
  let nextTagDraw = 0;
  let language = document.documentElement.lang;
  let clock = 0; // of the story
  let waited = 0;
  let phase = phaseAt(clock);
  let ride = 0; // the vehicles' own time
  let hurry = 1;
  let standstill = 0; // seconds the robot has lost to people in its zone
  let outage = 0;
  let strangerShare = 0;
  let shieldShare = 0;
  let twinShare = 0;
  let twinStep = 0; // share of its way the twin may go in this frame
  const twinPlace = new Vector3();
  const technicianWalk = createWalk(rounds.technician);
  const workerWalk = createWalk(rounds.worker);
  let faulty: (typeof vehicles)[number] | undefined;
  /** The pallet for the traceability story: just read by the gate on the right, whose lane stays in view */
  const findFaulty = () => vehicles.find(({ parked }) => parked) ?? vehicles.find(({ group, trace }) => group.position.x > 4 && trace.ageAt(time) < 1.6);
  const mayGoOn = () => {
    if (phase.story === "safety") return isInZone(workerWalk.at) === (phase.name === "calm");
    if (phase.story === "trace") return layout === TALL || Boolean(findFaulty());
    return link.isApproved || waited > PATIENCE_S;
  };
  let night = -1; // 0 day, 1 night; glides over when the theme changes
  let calm = 0;
  const [dayLight, moonLight, dayPlace, nightPlace] = [new Color("#fff1da"), new Color("#c3d4ff"), new Vector3(-12, 24, 14), new Vector3(9, 26, 12)];
  const light = (open: number) => {
    const isLight = document.documentElement.classList.contains("light");
    night = night < 0 ? Number(!isLight) : Math.min(Math.max(night + (isLight ? -0.02 : 0.02), 0), 1);
    const share = smooth(night);
    const mix = (day: number, dark: number) => day + (dark - day) * share;
    const power = mix(0.8, 0.4) + (1 - mix(0.8, 0.4)) * smooth(time / 2.2);
    sky.intensity = mix(1.5, 0.5) * power;
    sun.intensity = mix(2.5, 1.45) * power;
    sun.color.lerpColors(dayLight, moonLight, share);
    sun.position.lerpVectors(dayPlace, nightPlace, share);
    scene.environmentIntensity = mix(0.75, 0.42) * power;
    hubLight.intensity = mix(15, 90) * smooth((time - WAKE.centre) / 0.6) * (1 + open * 1.6);
    // Lamps flicker for a moment when they are switched on
    const on = smooth((time - 0.4) / 1.4);
    lighting.update(share, on < 1 && Math.sin(time * 31) > 0.55 ? on * 0.4 : on);
  };
  // The name plates of the cloud and the edge say what happens while the line is down
  const tellOutage = () => {
    const isDown = isOffline(clock);
    labels[1].draw(isDown ? { en: "No connection", tr: "Bağlantı yok" } : undefined);
    const kept = keptAt(clock);
    const prefix = layout === WIDE ? "Edge: " : ""; // no room for it on phones
    for (const label of labels.slice(3)) label.draw(isDown ? { en: `${prefix}${kept} kept`, tr: `${prefix}${kept} kayıt` } : undefined);
    if (phase.story === "cyber" && phase.name === "action") labels[3].draw({ en: "Blocked ✓", tr: "Engellendi ✓" });
  };
  const tellStory = () => {
    // Where pallets drive about, the faulty one itself raises the alarm
    const alerts = Object.entries(phase.story === "trace" && phase.name === "alarm" && layout === WIDE ? {} : phase.alerts).map(([machine, alert]) => ({ machine: Number(machine), alert: alert! }));
    tags.forEach((tag, i) => tag.setAlert(alerts.find(({ machine }) => machine === i)?.alert, time));
    frames.forEach((frame, i) => {
      mark(frame, alerts[i]?.machine ?? -1);
      if (alerts[i]) frame.material.color.set(cssColor(alerts[i].alert.color));
    });
    const { position, scale } = tags[SKID].sprite;
    spc.sprite.position.set(position.x + (scale.x + spc.sprite.scale.x) / 2, position.y - spc.sprite.scale.y * 0.2, position.z);
    spc.draw(measurementsAt(clock, 24));
    tellOutage();
    deskLabel.draw(phase.name !== "approval" ? deskTexts : link.isApproved ? { en: "You approved ✓", tr: "Onayladınız ✓" } : { en: "Approved ✓", tr: "Onaylandı ✓" });
  };
  const [dangerColor, warningColor, infoColor, accentColor] = [new Color(), new Color(), new Color(), new Color()];
  const applyTheme = () => {
    const isLight = document.documentElement.classList.contains("light");
    dangerColor.set(cssColor("--color-danger"));
    warningColor.set(cssColor("--color-warning"));
    infoColor.set(cssColor("--color-info"));
    accentColor.set(cssColor("--color-accent"));
    strangerLamp.color.copy(dangerColor);
    twin.applyTheme(isLight);
    shield.applyTheme(isLight);
    strangerLabel.draw();
    const background = new Color(cssColor("--color-bg"));
    fog.color = background;
    concrete.color.set(isLight ? "#d2d7d9" : "#14181b");
    pad.color.set(isLight ? "#c3c9cb" : "#23292d");
    gridLines.color.set(cssColor("--color-accent"));
    gridLines.opacity = isLight ? 0.16 : 0.13;
    sparkMaterial.color.set(isLight ? "#e8700a" : "#ffd9a0");
    sparkMaterial.blending = isLight ? NormalBlending : AdditiveBlending;
    sparkMaterial.needsUpdate = true;
    flow.applyTheme(isLight);
    liquid.applyTheme(isLight);
    finale.applyTheme();
    for (const signal of signals) signal.applyTheme(isLight);
    hub.applyTheme(isLight);
    for (const gate of gates) gate.applyTheme(isLight);
    for (const tag of tags) tag.draw(time);
    for (const label of labels) label.draw();
    for (const dashboard of dashboards) dashboard.draw(time, measurementsAt(clock, 24).values);
    pointer.material.color.set(cssColor("--color-accent"));
    tellStory();
  };

  // The page lays a button over every machine; this finds where they belong
  const bounds = placed.map(({ machine }) => new Box3().setFromObject(machine.group));
  const findSpots = (width: number, height: number): Spot[] => {
    camera.position.copy(eye);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    return bounds.map(({ min, max }, i) => {
      const { position, scale } = tags[i].sprite;
      const corners = [min.x, max.x].flatMap((x) => [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => new Vector3(x, y, z))));
      corners.push(position.clone().setY(position.y + scale.y / 2));
      const seen = corners.map((corner) => corner.project(camera));
      const xs = seen.map(({ x }) => ((x + 1) / 2) * width);
      const ys = seen.map(({ y }) => ((1 - y) / 2) * height);
      const [left, right] = [Math.max(Math.min(...xs), 0), Math.min(Math.max(...xs), width)];
      const [top, bottom] = [Math.max(Math.min(...ys), 0), Math.min(Math.max(...ys), height)];
      const slack = (right - left) * 0.08; // the box around a turned machine is wider than the machine
      return { left: left + slack, top, width: right - left - 2 * slack, height: bottom - top };
    });
  };

  let pixelRatio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.5 : 2);
  let view = layout;
  const eye = new Vector3();
  const target = new Vector3();
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    camera.aspect = width / height;
    view = camera.aspect < 1 ? TALL : WIDE;
    // On squarer windows widen the view, so the machines at the sides stay whole
    const widen = view === WIDE ? Math.max(2 / camera.aspect, 1) : Math.max(0.46 / camera.aspect, 1);
    camera.fov = (Math.atan(Math.tan((view.fov * Math.PI) / 360) * widen) * 360) / Math.PI;
    camera.updateProjectionMatrix();
    // ...and look from a little higher, which spreads the rows over the extra height
    const squarer = view === WIDE ? Math.min(Math.max((1.94 - camera.aspect) / 0.43, 0), 1) : 0;
    eye.copy(view.from).setY(view.from.y + squarer * 0.7);
    target.copy(view.at).setZ(view.at.z + squarer * 3.3);
    if (desk) {
      // The desk and the gates stay low in any window, clear of the name and the buttons: find the
      // spot of floor that shows at a given height (-1 is the bottom edge, 1 the top)
      camera.position.copy(eye);
      camera.lookAt(target);
      camera.updateMatrixWorld();
      const floorAt = (height: number) => {
        const ray = new Vector3(0, height, 0.5).unproject(camera).sub(eye);
        return eye.z - (eye.y / ray.y) * ray.z;
      };
      desk.group.position.z = Math.min(floorAt(-0.92) - DESK_DEPTH, 9.8);
      deskLabel.sprite.position.set(0, 2.75, desk.group.position.z - 0.6);
      for (const { group } of gates) group.position.z = floorAt(-0.68);
    }
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    link.onLayout(findSpots(width, height));
    render();
  };

  const mouse = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  const lookAt = new Vector3();

  let isBuilt = false;
  let canExplore = true;
  let marked = -1;
  mark(pointer, marked);
  function render() {
    if (!isBuilt) return;
    const p = getProgress();
    const dive = smooth(p / DIVE_END);
    const open = smooth((p - DIVE_END + 0.14) / 0.24);
    if (canExplore !== p < HOTSPOTS_UNTIL) {
      canExplore = !canExplore;
      link.onExplore(canExplore);
    }
    if (marked !== link.marked) {
      tags[marked]?.setLive(false, time);
      marked = link.marked;
      tags[marked]?.setLive(true, time);
      mark(pointer, marked);
    }
    light(open);
    placed.forEach((_, i) => (tags[i].sprite.material.opacity = smooth((time - WAKE.machine(i)) / 0.5)));
    deskLabel.sprite.material.opacity = smooth((time - WAKE.back) / 0.5);
    labels.forEach(({ sprite }, i) => (sprite.material.opacity = smooth((time - [WAKE.centre, WAKE.cloud, WAKE.ai, WAKE.edge, WAKE.edge][i]) / 0.5) * (i > 2 ? 1 - open : 1))); // the camera ends up beside the edge cabinets
    if (phaseAt(clock) !== phase) {
      phase = phaseAt(clock);
      if (phase.story === "trace" && phase.name === "alarm") {
        faulty = layout === WIDE ? findFaulty() : undefined;
        if (faulty) {
          // Its place in the traffic drives on without it; a lap later it joins in again, with a new pallet
          if (!faulty.parked) faulty.parked = { ride, until: ride + LAP_S };
          else if (faulty.parked.until - ride < 25) faulty.parked.until += LAP_S;
          faulty.trace.show(`PLT-0${faulty.number + faulty.lapAt(faulty.parked.ride) * loads.length}`, time, true);
        }
      } else if (faulty && (phase.story !== "trace" || phase.name === "calm")) {
        faulty.trace.release(time);
        faulty = undefined;
      }
      tellStory();
      link.onPhase(phase);
      if (phase.name === "action") link.isApproved = false;
    }
    for (const { material } of frames) material.opacity = phase.name === "alarm" ? 0.6 + Math.sin(time * 7) * 0.4 : 0.9;
    camera.position.lerpVectors(eye, end.from, dive);
    camera.position.x += look.x * 1.6 * (1 - dive);
    camera.position.y -= look.y * 0.8 * (1 - dive);
    camera.lookAt(lookAt.lerpVectors(target, end.at, dive));

    placed.forEach(({ machine }, i) => machine.update(Math.max(time - WAKE.machine(i) - (i === ROBOT ? standstill : 0), 0)));
    const isRobotStopped = isInZone(workerWalk.at);
    if (isRobotStopped) spark.at = null;
    zone.material.color.set(isRobotStopped ? dangerColor : warningColor);
    zone.material.opacity += ((phase.story === "safety" ? (isRobotStopped ? 0.55 : 0.28) : 0) - zone.material.opacity) * 0.1;
    zone.visible = zone.material.opacity > 0.01;
    people.forEach((person, i) => person.update(time + i * 2.3));
    desk?.update(time);
    worker.group.position.set(workerWalk.at.x, 0, workerWalk.at.z);
    worker.group.rotation.y = workerWalk.at.turn;
    worker.update(time + 4.6, workerWalk.at.stride);
    const { x, z, turn, stride } = technicianWalk.at;
    walker.group.position.set(x, z < -4 ? 0.08 : 0, z); // the machine stands on a raised pad
    walker.group.rotation.y = turn;
    walker.update(time, stride);
    let reading = 0; // which lane is being read: -1 left, 1 right
    for (const vehicle of layout === WIDE ? vehicles : []) {
      const { parked } = vehicle;
      if (parked && ride >= parked.until) vehicle.parked = null;
      vehicle.update(vehicle.parked?.ride ?? ride);
      const { position } = vehicle.group;
      position.x += smooth(vehicle.aside) * 2.2;
      const isInGate = Math.abs(position.z - gates[0].group.position.z) < 1.1;
      if (isInGate) reading = Math.sign(position.x);
      // Read when it leaves the beam: the pallet now has an identity in the system
      if (vehicle.wasInGate && !isInGate) vehicle.trace.show(`PLT-0${vehicle.number + vehicle.lapAt(ride) * loads.length}`, time);
      vehicle.wasInGate = isInGate;
      vehicle.trace.update(time, position);
    }
    for (const gate of gates) gate.update(time, gate.side === reading);
    hub.update(time, Math.max(phase.name === "analysis" ? 1 : 0, open));
    finale.update(time, open);
    const news = signalAt(clock);
    calm += ((news ? 1 : 0) - calm) * 0.06;
    outage += ((isOffline(clock) ? 1 : 0) - outage) * 0.12;
    flow.update(time, calm, outage);
    const running = news && storySignals[phase.story][news.signal];
    for (const signal of signals) signal.update(time, running?.includes(signal) ? news!.along : null);
    const { isThere, isShielded, flash } = intruderAt(clock);
    strangerShare += (Number(isThere) - strangerShare) * 0.09;
    stranger.visible = strangerLabel.sprite.visible = strangerShare > 0.01;
    stranger.scale.setScalar(strangerSize * strangerShare);
    strangerLabel.sprite.material.opacity = strangerShare;
    shieldShare += (Number(isShielded) - shieldShare) * 0.1;
    shield.mesh.visible = shieldShare > 0.01;
    shield.update(time, shieldShare * (0.7 + flash * 1.3), infoColor);
    // The twin rises out of its machine and later sinks back into it
    twinShare = Math.min(Math.max(twinShare + (twinAt(clock).isOut ? 1 : -1) * twinStep, 0), 1);
    twinStep = 0;
    twin.group.visible = twinShare > 0;
    if (twin.group.visible) {
      const rise = smooth(twinShare);
      const { group } = placed[CNC].machine;
      const { x, y, z, size } = layout.twin;
      twin.group.position.lerpVectors(group.position, twinPlace.set(x, y + Math.sin(time * 1.3) * 0.12, z), rise);
      twin.group.scale.setScalar(spots[CNC].size * (1 - rise) + size * rise);
      twin.group.rotation.y = placed[CNC].turn + Math.sin(time * 0.6) * 0.35 * rise;
      twin.update(time, Math.min(twinShare * 3, 1), twinAt(clock).isProven ? accentColor : infoColor);
    }
    // The control chart opens with the quality alarm and stays until all is well again
    spc.material.opacity += (Number(phase.story === "quality" && phase.name !== "calm") - spc.material.opacity) * 0.08;
    spc.sprite.visible = spc.material.opacity > 0.01;
    liquid.update(time);

    sparks.visible = spark.at !== null;
    arcLight.intensity = 0;
    if (spark.at) {
      arcLight.position.copy(spark.at);
      arcLight.position.y += 0.3;
      arcLight.intensity = 14 + Math.sin(time * 71) * Math.sin(time * 43) * 12;
      for (let i = 0; i < SPARKS; i++) {
        const age = (time * 1.7 + i * 0.618) % 1;
        const angle = i * 2.4;
        const speed = 0.5 + ((i * 7) % 10) / 9;
        sparkPositions.set([spark.at.x + Math.cos(angle) * speed * age, spark.at.y + age * 1.5 - age * age * 2.6, spark.at.z + Math.sin(angle) * speed * age], i * 3);
      }
      sparkGeometry.attributes.position.needsUpdate = true;
    }
    if (time >= nextTagDraw) {
      nextTagDraw = time + TAG_REFRESH_S;
      tags[marked]?.draw(time);
      if (outage > 0.01) tellOutage();
      if (spc.sprite.visible) spc.draw(measurementsAt(clock, 24));
      for (const dashboard of dashboards) dashboard.draw(time, measurementsAt(clock, 24).values);
      if (document.documentElement.lang !== language) {
        language = document.documentElement.lang;
        for (const tag of tags) tag.draw(time);
        for (const label of [...labels, strangerLabel]) label.draw();
        tellStory();
      }
    }
    for (const tag of tags) tag.update(time);
    renderer.render(scene, camera);
  }

  let frame = 0;
  let last = 0;
  let samples = 0;
  let sampleTime = 0;
  const tick = (now: number) => {
    const elapsed = Math.max(now - last, 0); // a frame can be stamped just before start() ran
    last = now;
    const step = Math.min(elapsed / 1000, 0.05);
    time += step;
    waited = phase.name === "waiting" ? waited + step : 0;
    if (link.wanted) {
      clock = cueOf(link.wanted);
      waited = 0;
      link.wanted = null;
      link.isApproved = false;
    }
    clock = advance(clock, step, mayGoOn());
    twinStep = step / 1.8;
    technicianWalk.step(technicianGoal(clock, time), step);
    workerWalk.step(workerGoal(clock), step);
    if (isInZone(workerWalk.at)) standstill += step;
    // The traffic speeds up a little while the traceability story waits for its pallet
    hurry += ((phase.story === "trace" && phase.name === "calm" ? 2.5 : 1) - hurry) * 0.05;
    ride += step * hurry;
    for (const vehicle of vehicles) {
      const { parked } = vehicle;
      const isAside = parked && parked.until - ride > 1.6 && !(vehicle === faulty && (phase.name === "alarm" || phase.name === "analysis"));
      vehicle.aside = Math.min(Math.max(vehicle.aside + (isAside ? step : -step) / 1.5, 0), 1);
    }
    look.x += (mouse.x - look.x) * 0.05;
    look.y += (mouse.y - look.y) * 0.05;
    render();
    frame = requestAnimationFrame(tick);

    // Struggling device: first drop resolution and shadows, then hand back to the 2D network.
    if (elapsed < 250 && ++samples > 20) sampleTime += elapsed;
    if (samples === 100) {
      const isSlow = sampleTime / 80 > SLOW_FRAME_MS;
      samples = sampleTime = 0;
      if (isSlow && sun.castShadow) {
        sun.castShadow = false;
        pixelRatio = 1;
        resize();
      } else if (isSlow) onSlow();
    }
  };
  const start = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  applyTheme();
  resize();
  yield;
  // Prepare the shaders off the main thread, then send the models to the graphics card a few at a time
  yield renderer.compileAsync(scene, camera);
  isBuilt = true;
  // (parts, not whole machines: the furnace holds a light, and a change in lights rebuilds every shader)
  const hidden: Object3D[] = [];
  scene.traverseVisible((object) => {
    if (object instanceof Mesh || object instanceof Sprite) hidden.push(object);
  });
  for (const part of hidden) part.visible = false;
  // Still invisible to the visitor, so a tiny picture is enough: it loads everything without the painting work
  renderer.setPixelRatio(1);
  renderer.setSize(64, 64, false);
  // One new material at a time: its first use is what costs. (Several at once finish 0.1 s sooner but freeze the page for longer.)
  hidden.sort((a, b) => (a as Mesh<BufferGeometry, Material>).material.id - (b as Mesh<BufferGeometry, Material>).material.id);
  let isFirst = true;
  while (hidden.length) {
    const { material } = hidden[0] as Mesh;
    let count = 1;
    while (count < 16 && (hidden[count] as Mesh | undefined)?.material === material) count++;
    for (const part of hidden.splice(0, count)) part.visible = true;
    // Shadows only twice: at first, which prepares their shader, and when everything is there
    renderer.shadowMap.autoUpdate = isFirst || !hidden.length;
    isFirst = false;
    renderer.render(scene, camera);
    yield;
  }
  resize();
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(container);
  const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
  visibility.observe(container);
  const stopThemeWatch = onThemeChange(() => {
    applyTheme();
    render();
  });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  renderer.domElement.addEventListener("webglcontextlost", onSlow);
  onReady();
  let isGone = false;
  const lateTimer = setTimeout(async () => {
    await renderer.compileAsync(late, camera, scene);
    if (!isGone) scene.add(late);
  }, 700);

  return () => {
    isGone = true;
    clearTimeout(lateTimer);
    scene.add(late); // so that it is cleaned up with the rest
    stop();
    sizeObserver.disconnect();
    visibility.disconnect();
    stopThemeWatch();
    window.removeEventListener("pointermove", onPointerMove);
    renderer.domElement.removeEventListener("webglcontextlost", onSlow);
    const used = new Set<Material>([...Object.values(materials), concrete, pad, aisle, gridLines, sparkMaterial]);
    concrete.alphaMap?.dispose();
    scene.traverse((object) => {
      if (object instanceof Mesh || object instanceof LineSegments || object instanceof Points) {
        object.geometry.dispose();
        if (object.material.map) object.material.map.dispose();
        used.add(object.material);
      } else if (object instanceof Sprite) used.add(object.material);
    });
    for (const material of used) material.dispose();
    for (const part of [flow, liquid, ...signals, spc, ...tags, ...labels, deskLabel, strangerLabel, ...vehicles.map(({ trace }) => trace)]) part.dispose();
    sun.dispose();
    environment.dispose();
  };
}

const STEP_MS = 7;

// Runs the build in slices that fit between two frames; stopping halfway just drops the canvas.
function createFactory(container: HTMLElement, getProgress: () => number, link: Link, onReady: () => void, onSlow: () => void) {
  let renderer: WebGLRenderer | undefined;
  let cleanUp: (() => void) | undefined;
  let isStopped = false;
  const run = async () => {
    const environment = await loadEnvironment(environmentUrl);
    if (isStopped) return;
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.debug.checkShaderErrors = import.meta.env.DEV; // asking for errors makes the page wait for the graphics card
    const steps = buildFactory(renderer, environment, container, getProgress, link, onReady, onSlow);
    let sliceStart = performance.now();
    for (;;) {
      const { done, value } = steps.next();
      if (done) {
        cleanUp = value;
        return;
      }
      if (value) await value;
      if (value || performance.now() - sliceStart > STEP_MS) {
        await nextTask();
        sliceStart = performance.now();
      }
      if (isStopped) return;
    }
  };
  run().catch(() => {
    if (!isStopped) onSlow(); // no usable WebGL after all
  });
  return () => {
    isStopped = true;
    cleanUp?.();
    renderer?.dispose();
    renderer?.forceContextLoss();
    renderer?.domElement.remove();
  };
}

const nextTask = () => new Promise((resolve) => setTimeout(resolve));

const STORY_ICONS = { quality: ChartSpline, repair: Wrench, safety: ShieldAlert, trace: QrCode, outage: CloudOff, cyber: LockKeyhole, twin: Copy } satisfies Record<StoryName, unknown>;

type Note = { before: string; alarm?: string; during: string; after: string };

type Props = {
  progress: MotionValue<number>;
  /** What each machine's button is called, in the order of `plans` */
  names: readonly string[];
  selected: number | null;
  onStory: (phase: Phase) => void;
  onSelect: (machine: number, spot: Spot) => void;
  onReady: () => void;
  onSlow: () => void;
};

// `onReady` and `onSlow` must be stable functions: changing them rebuilds the scene.
export default function FactoryScene({ progress, names, selected, onStory, onSelect, onReady, onSlow }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [canExplore, setCanExplore] = useState(true);
  const [pointed, setPointed] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase | null>(null);
  const [hasApproved, setHasApproved] = useState(false);
  const { ui } = useContent();
  const link = useRef<Link>({
    marked: -1,
    isApproved: false,
    wanted: null,
    onLayout: setSpots,
    onExplore: setCanExplore,
    onPhase: () => {},
  });
  useEffect(() => {
    link.current.onPhase = (next) => {
      setPhase(next);
      if (next.name === "alarm") setHasApproved(false);
      onStory(next);
    };
  }, [onStory]);
  const isAsking = phase?.name === "waiting" || (phase?.name === "approval" && hasApproved);
  const story = phase?.story ?? storyNames[0];
  const ask = isAsking && story in ui.hero.ask ? ui.hero.ask[story as keyof typeof ui.hero.ask] : null;
  // Most stories also say in one line what is going on
  const notes: Note | undefined = ui.hero.notes[story as keyof typeof ui.hero.notes];
  const moment = !phase || phase.name === "calm" ? "before" : phase.name === "solved" ? "after" : "during";
  const note = ask || !notes ? null : ((phase?.name === "alarm" && notes.alarm) || notes[moment]);
  const pick = (wanted: StoryName) => {
    link.current.wanted = wanted;
    setHasApproved(false);
  };

  useEffect(() => {
    if (!ref.current) return;
    return createFactory(ref.current, () => progress.get(), link.current, onReady, onSlow);
  }, [progress, onReady, onSlow]);

  useEffect(() => {
    link.current.marked = pointed ?? selected ?? -1;
  }, [pointed, selected]);

  return (
    <>
      <div ref={ref} aria-hidden="true" className="h-full w-full" />
      {canExplore &&
        spots.map((spot, i) => (
          <button
            key={i}
            type="button"
            aria-label={names[i]}
            aria-haspopup="dialog"
            aria-expanded={selected === i}
            // Nearer machines stand lower on the screen and lie on top
            style={{ ...spot, zIndex: Math.round(spot.top + spot.height) }}
            onPointerEnter={() => setPointed(i)}
            onPointerLeave={() => setPointed(null)}
            onFocus={() => setPointed(i)}
            onBlur={() => setPointed(null)}
            onClick={() => onSelect(i, spot)}
            className={`absolute cursor-pointer rounded-2xl ${focusRing}`}
          />
        ))}
      {canExplore && selected === null && (note || ask) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          key={story}
          className="fixed inset-x-4 bottom-18 z-[9999] mx-auto w-fit overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface) p-2 pl-4 shadow-xl sm:absolute min-[1440px]:bottom-4"
        >
          <div className="flex min-h-10 items-center gap-4 text-sm">
            <p className="pr-2">{note ?? (hasApproved ? ask!.thanks : ask!.question)}</p>
            {ask && !hasApproved && (
              <button
                type="button"
                onClick={() => {
                  link.current.isApproved = true;
                  setHasApproved(true);
                }}
                className={`h-10 shrink-0 cursor-pointer rounded-xl bg-(--color-accent) px-4 font-semibold text-(--color-bg) hover:opacity-90 ${focusRingOnAccent}`}
              >
                {ask.approve}
              </button>
            )}
          </div>
          {/* Time left until the operators decide themselves */}
          {ask && !hasApproved && <motion.div aria-hidden="true" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: PATIENCE_S, ease: "linear" }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-(--color-accent)" />}
        </motion.div>
      )}
      {canExplore && (
        <div
          role="group"
          aria-label={ui.hero.stories.title}
          className={`fixed inset-x-0 bottom-4 z-[9999] mx-auto flex w-fit gap-0.5 rounded-full border border-(--color-border) bg-(--color-surface)/90 p-0.5 sm:absolute lg:right-6 lg:left-auto lg:mx-0 ${selected === null ? "" : "max-lg:hidden"}`}
        >
          {storyNames.map((name) => {
            const Icon = STORY_ICONS[name];
            const isCurrent = name === story;
            return (
              <button
                key={name}
                type="button"
                aria-label={ui.hero.stories.names[name]}
                aria-pressed={isCurrent}
                title={ui.hero.stories.names[name]}
                onClick={() => pick(name)}
                className={`flex h-11 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-xs font-medium sm:px-2.5 lg:h-10 lg:text-sm ${isCurrent ? "bg-(--color-accent) text-(--color-bg)" : "text-(--color-text-muted) hover:text-(--color-accent)"} ${focusRing}`}
              >
                <Icon size={17} aria-hidden="true" />
                <span className={isCurrent ? "" : "hidden min-[2200px]:inline"}>{ui.hero.stories.names[name]}</span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
