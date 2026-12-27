import { ACESFilmicToneMapping, DirectionalLight, Group, HemisphereLight, type Material, Mesh, type Object3D, OrthographicCamera, PCFSoftShadowMap, PlaneGeometry, Scene, ShadowMaterial, type Texture, Vector3, WebGLRenderer } from "three";
import { createCnc, createEdge, createQrMaterial, createWelder } from "./machines";
import { createMaterials } from "./parts";
import { createControlDesk, createPerson, type Look } from "./people";
import { createAgent, createBottle, createConveyor, createExtractor, createFiller, createFirewall, createMeters, createMill, createMotor, createPanel, createParcel, createPlant, createRacks, createReader, createScreen, createStorage, createValve, createWorkstation } from "./props";
import { createFurnace, createPress, createSilos } from "./utilities";

// The plant's machines as pictures for the sections below the hero: seen from the isometric angle of
// scenes/iso.tsx, transparent, with their shadow. `npm run sprites` renders them; visitors never load this.

/** Which meshes a picture shows. The others still cast their shadow if `shadow` is true. */
type Shot = { model: Object3D; shows?: (mesh: Mesh) => boolean; shadow?: boolean };
type Shots = Record<string, () => Shot>;

const PERSON = 1.95; // people are modelled in metres, machines a little larger
const centreOf = (mesh: Mesh) => {
  mesh.geometry.computeBoundingBox();
  return mesh.localToWorld(mesh.geometry.boundingBox!.getCenter(new Vector3()));
};
const isWithin = (mesh: Object3D, owner: Object3D): boolean => mesh === owner || (!!mesh.parent && isWithin(mesh.parent, owner));

function createShots(): Shots {
  const m = createMaterials();
  for (const lamp of [m.lampGreen, m.lampBlue]) lamp.emissiveIntensity = 0.55; // no glow around them here, so keep their colour
  const qr = createQrMaterial();
  const engineer: Look = { vest: m.vestLime, shirt: m.shirtBlue, helmet: m.white, skin: m.skinLight, hair: m.hairBrown, trousers: m.navy };
  const operator: Look = { vest: m.vestOrange, shirt: m.shirtGrey, helmet: m.yellow, skin: m.skinTan, hair: m.hairDark, trousers: m.denim };
  const technician: Look = { vest: m.vestOrange, shirt: m.navy, helmet: m.blue, skin: m.skinLight, hair: m.hairDark, trousers: m.navy, hasTiedHair: true };

  const person = (look: Look, pose: "standing" | "tablet" | "walking", turn: number, stride = 0) => () => {
    const { group, update } = createPerson(m, look, pose);
    update(1.02, stride);
    group.rotation.y = turn;
    group.scale.setScalar(PERSON);
    const model = new Group();
    model.add(group);
    return { model, shadow: true };
  };
  // The ram travels between the parts behind it and those in front of it, so the press comes in layers
  const press = (part: "back" | "ram" | "front") => () => {
    const { group, update } = createPress(m);
    update(0);
    group.updateWorldMatrix(true, true);
    const ram = group.children.find((child) => child.userData.moving)!;
    const partOf = (mesh: Mesh) => {
      if (isWithin(mesh, ram)) return "ram";
      const { x, y, z } = centreOf(mesh);
      return x > 1 || y > 3.5 || z > 0.9 ? "front" : "back";
    };
    return { model: group, shows: (mesh: Mesh) => partOf(mesh) === part, shadow: part === "back" };
  };
  // The arm turns about its shoulder, the rest stands still
  const welder = (part: "base" | "arm") => () => {
    const { group, update } = createWelder(m, () => {});
    update(4.6);
    const arm = group.children[0].children.find((child) => child.userData.moving)!;
    return { model: group, shows: (mesh: Mesh) => isWithin(mesh, arm) === (part === "arm"), shadow: part === "base" };
  };
  // The conveyor runs towards the viewer's left, its products show their label on the right
  const turned = (object: Object3D) => {
    object.rotation.y = Math.PI / 2;
    const model = new Group();
    model.add(object);
    return model;
  };
  const still = (create: () => Object3D) => () => ({ model: create(), shadow: true });
  const machine = (create: () => { group: Group; update: (time: number) => void }) =>
    still(() => {
      const { group, update } = create();
      update(0);
      return group;
    });
  // Whatever passes through a gate is in front of its far leg and behind the rest, so it comes in two
  // pictures. `side` is the axis from leg to leg. Draw: back, conveyor, products, front.
  const gate = (name: string, create: () => Object3D, side: "x" | "z"): Shots => {
    const isBack = (mesh: Mesh) => centreOf(mesh)[side] < -1;
    return {
      [`${name}-back`]: () => ({ model: create(), shows: isBack, shadow: true }),
      [`${name}-front`]: () => ({ model: create(), shows: (mesh) => !isBack(mesh) }),
    };
  };
  // One meter of the row, without the frame it hangs on
  const meter = (from: number, to: number) => () => ({
    model: createMeters(m),
    shows: (mesh: Mesh) => {
      const { x, y, z } = centreOf(mesh);
      return x > from && x < to && y > 0.3 && z > -0.4;
    },
  });

  return {
    "press-back": press("back"),
    "press-ram": press("ram"),
    "press-front": press("front"),
    "robot-base": welder("base"),
    "robot-arm": welder("arm"),
    cnc: still(() => {
      const { group, update } = createCnc(m);
      update(3);
      return group;
    }),
    panel: still(() => createPanel(m)),
    meters: still(() => createMeters(m)),
    conveyor: still(() => turned(createConveyor(m, 11.5))),
    ...gate("reader", () => turned(createReader(m)), "x"),
    parcel: () => ({ model: createParcel(m, qr) }),
    // The same line towards the viewer's right, for the resume cards
    "conveyor-right": still(() => createConveyor(m, 11.5)),
    ...gate("reader-right", () => createReader(m), "z"),
    "bottle-empty": () => ({ model: createBottle(m, false) }),
    "bottle-full": () => ({ model: createBottle(m, true) }),
    ...gate("filler", () => createFiller(m), "z"),
    ...Object.fromEntries([0, 1, 2, 3].map((i) => [`valve-${i}`, still(() => createValve(m, i / 3))])),
    plant: still(() => createPlant(m)),
    furnace: machine(() => createFurnace(m)),
    silos: machine(() => createSilos(m)),
    workstation: still(() => createWorkstation(m)),
    storage: still(() => createStorage(m)),
    ...gate("firewall", () => createFirewall(m), "z"),
    server: still(() => createRacks(m, 1)),
    motor: still(() => createMotor(m)),
    mill: still(() => createMill(m)),
    extractor: still(() => createExtractor(m)),
    "meter-electricity": meter(-3, -0.95),
    "meter-water": meter(-0.95, 1.05),
    "meter-gas": meter(1.05, 3),
    edge: still(() => createEdge(m).group),
    racks: still(() => createRacks(m, 3)),
    screen: still(() => createScreen(m)),
    agent: still(() => createAgent(m)),
    desk: still(() => {
      const { group, update } = createControlDesk(m, [{ ...operator, helmet: undefined }, { ...engineer, helmet: undefined, hasTiedHair: true }], [m.lampScreen]);
      update(1);
      group.scale.setScalar(PERSON);
      const model = new Group();
      model.add(group);
      return model;
    }),
    technician: person(technician, "tablet", 0.5),
    engineer: person(engineer, "tablet", 0.9),
    operator: person(operator, "standing", 0.6),
    visitor: person(operator, "walking", -Math.PI / 2, 1),
    mechanic: person(technician, "standing", 2.2),
  };
}

const LIGHT = { night: { sun: "#d3e0ff", power: 1.9, sky: 0.55, reflections: 0.55, shadow: 0.5 }, day: { sun: "#fff1da", power: 2.5, sky: 0.95, reflections: 0.75, shadow: 0.22 } };
export type SpriteTheme = keyof typeof LIGHT;
/** x, y: the picture's top left corner, seen from the model's origin on the floor; in units of the model */
export type SpriteFrame = { x: number; y: number; w: number; h: number };

/** One unit of the model along an axis of scenes/iso.tsx is this much shorter in a true isometric view. */
const FORESHORTENING = Math.sqrt(2 / 3);

/** Renders every picture at `density` pixels per unit and hands it over, cut to its content. */
export function renderSprites(environment: Texture, density: number, onPicture: (name: string, theme: SpriteTheme, picture: HTMLCanvasElement, frame: SpriteFrame) => void, only?: string[]) {
  const VIEW = 22; // units of the model that fit in the raw picture
  const SHARPER = 2;
  const size = Math.round(VIEW * density);
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(size * SHARPER, size * SHARPER, false);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const half = (VIEW * FORESHORTENING) / 2;
  const camera = new OrthographicCamera(-half, half, half, -half, 0.1, 100);
  camera.position.set(25, 25, 25);
  camera.lookAt(0, 0, 0);

  for (const [name, shoot] of Object.entries(createShots())) {
    if (only && !only.includes(name)) continue;
    const { model, shows = () => true, shadow = false } = shoot();
    model.updateWorldMatrix(true, true);
    const meshes: Mesh[] = [];
    model.traverse((object) => object instanceof Mesh && meshes.push(object));
    for (const mesh of meshes) {
      const material = mesh.material as Material;
      mesh.castShadow = !material.transparent;
      mesh.receiveShadow = true;
      if (shows(mesh)) continue;
      if (!shadow) mesh.visible = false;
      // Unseen, but its shadow stays
      else mesh.material = Object.assign(material.clone(), { colorWrite: false, depthWrite: false });
    }
    const scene = new Scene();
    scene.environment = environment;
    scene.add(model);
    const floorMaterial = new ShadowMaterial();
    const floor = new Mesh(new PlaneGeometry(60, 60), floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.visible = shadow;
    const sky = new HemisphereLight("#eaf2ff", "#3a4650", 1);
    const sun = new DirectionalLight("#fff", 1);
    sun.position.set(-5, 21, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 5;
    sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
    scene.add(floor, sky, sun);

    const shots = (Object.keys(LIGHT) as SpriteTheme[]).map((theme) => {
      const light = LIGHT[theme];
      sun.color.set(light.sun);
      sun.intensity = light.power;
      sky.intensity = light.sky;
      scene.environmentIntensity = light.reflections;
      floorMaterial.opacity = light.shadow;
      renderer.render(scene, camera);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(renderer.domElement, 0, 0, size, size);
      return { theme, canvas, ctx };
    });

    // Both themes get the same cut
    let [left, top, right, bottom] = [size, size, 0, 0];
    for (const { ctx } of shots) {
      const { data } = ctx.getImageData(0, 0, size, size);
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 6) continue;
        const [x, y] = [((i - 3) / 4) % size, Math.floor((i - 3) / 4 / size)];
        [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(bottom, y + 1)];
      }
    }
    const round = (value: number) => Math.round((value / density) * 1000) / 1000;
    const frame = { x: round(left - size / 2), y: round(top - size / 2), w: round(right - left), h: round(bottom - top) };
    for (const { theme, canvas } of shots) {
      const picture = document.createElement("canvas");
      picture.width = right - left;
      picture.height = bottom - top;
      picture.getContext("2d")!.drawImage(canvas, -left, -top);
      onPicture(name, theme, picture, frame);
    }
  }
}
