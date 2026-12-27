import { AdditiveBlending, CanvasTexture, Color, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, type Object3D, PlaneGeometry } from "three";
import { glowTexture } from "./dataFlow";
import { bake, box, cylinder, put, type Materials } from "./parts";

const FLAT = -Math.PI / 2;

// Sunlight falling through a row of roof windows, slanted across the floor
function windowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.filter = "blur(3px)";
  ctx.fillStyle = "#fff";
  ctx.setTransform(1, 0, -0.35, 1, 90, 0);
  for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) for (const half of [0, 22]) ctx.fillRect(20 + k * 82 + half, 40 + row * 160, 18, 84);
  return new CanvasTexture(canvas);
}

// A lamp's beam: bright at the lamp, gone before it reaches the floor
function beamTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 128);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,.35)");
  gradient.addColorStop(0.85, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 4, 128);
  return new CanvasTexture(canvas);
}

/* Day and night shift. By day the sun shines in through the roof windows; by night a lamp post lights
   every machine and the vehicles drive with their headlights on. Painted light, not real light
   sources: those would make every surface in the plant slower to draw. */
export function createLighting(m: Materials, places: { x: number; z: number; size: number; turn: number; side: number }[], vehicles: Object3D[]) {
  const group = new Group();
  const glow = glowTexture();
  const lens = new MeshBasicMaterial({ toneMapped: false });
  const light = { color: "#ffcf8a", transparent: true, depthWrite: false, blending: AdditiveBlending };
  const pool = new MeshBasicMaterial({ ...light, map: glow });
  const cone = new MeshBasicMaterial({ ...light, map: beamTexture(), side: DoubleSide });
  const sunshine = new MeshBasicMaterial({ color: "#fffaf0", transparent: true, depthWrite: false, map: windowTexture() });

  const lamps = new Group();
  for (const { x, z, size, turn, side } of places) {
    const place = put(lamps, new Group(), [x, 0, z], [0, turn, 0]);
    place.scale.setScalar(size);
    const at = side * 3.5;
    cylinder(place, m.dark, 0.07, 5.6, [at, 2.8, -2.3], "y", 10);
    box(place, m.dark, [1.3, 0.09, 0.1], [at - side * 0.6, 5.6, -2.3], undefined, 0);
    box(place, m.dark, [0.8, 0.12, 0.42], [at - side * 1.1, 5.52, -2.3], undefined, 0.03);
    box(place, lens, [0.68, 0.05, 0.32], [at - side * 1.1, 5.44, -2.3], undefined, 0);
    put(place, new Mesh(new CylinderGeometry(0.3, 1.9, 5.3, 20, 1, true), cone), [at - side * 1.1, 2.75, -2.3]);
    put(place, new Mesh(new PlaneGeometry(12, 9), pool), [side * 0.6, 0.11, -0.2], [FLAT, 0, 0]);
  }
  bake(lamps);
  const sun = put(group, new Mesh(new PlaneGeometry(58, 44), sunshine), [0, 0.012, -6], [FLAT, 0, 0]);
  group.add(lamps);
  for (const vehicle of vehicles) put(vehicle, new Mesh(new PlaneGeometry(2.4, 5), pool), [0, 0.05, 2.6], [FLAT, 0, 0]);

  const [off, on] = [new Color("#cfd4d6"), new Color("#fff0d0")];
  return {
    group,
    /** `night` from 0 (day) to 1; `power` from 0 to 1 while the lamps are being switched on */
    update(night: number, power: number) {
      const shine = night * power;
      lens.color.lerpColors(off, on, shine);
      pool.opacity = shine * 0.34;
      cone.opacity = shine * 0.16;
      sunshine.opacity = (1 - night) * power * 0.85;
      sun.visible = night < 0.99;
    },
  };
}
