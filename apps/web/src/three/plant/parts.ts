import {
  BoxGeometry,
  type BufferGeometry,
  CurvePath,
  CylinderGeometry,
  Group,
  LineCurve3,
  type Material,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  QuadraticBezierCurve3,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Point = [number, number, number];

/** One machine: its model, how it moves, and where its measurement tag floats (in its own space). */
export type Machine = { group: Group; tagAt: Vector3; update: (time: number) => void };

export function createMaterials() {
  const metal = (color: string, metalness: number, roughness: number) => new MeshStandardMaterial({ color, metalness, roughness });
  const lamp = (color: string) => new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.6, roughness: 0.4 });
  return {
    white: metal("#dfe3e6", 0.1, 0.42),
    grey: metal("#8d979f", 0.35, 0.45),
    dark: metal("#2a3037", 0.4, 0.5),
    rubber: metal("#15181b", 0, 0.85),
    steel: metal("#c3cad0", 0.95, 0.26),
    chrome: metal("#eef1f3", 1, 0.12),
    orange: metal("#f07f1d", 0.15, 0.38),
    yellow: metal("#f2b705", 0.1, 0.45),
    blue: metal("#2f6da8", 0.3, 0.38),
    green: metal("#2f9e6e", 0.2, 0.4),
    ceramic: metal("#7a4330", 0.05, 0.25),
    copper: metal("#c77b48", 0.9, 0.3),
    card: metal("#b98a5a", 0, 0.9),
    glass: new MeshStandardMaterial({ color: "#9fc4d6", metalness: 0.2, roughness: 0.06, transparent: true, opacity: 0.2, depthWrite: false }),
    lampGreen: lamp("#34d399"),
    lampAmber: metal("#6b4a10", 0, 0.5),
    lampRed: metal("#5e1c1c", 0, 0.5),
    lampWhite: lamp("#e8f4ff"),
    lampBlue: lamp("#3b9eff"),
    lampFire: lamp("#ff7a1a"),
    lampScreen: lamp("#12364a"),
    lampStrip: new MeshStandardMaterial({ color: "#e9edf0", emissive: "#e9edf0", emissiveIntensity: 0.25, roughness: 0.4 }),
    vestOrange: metal("#ff6a13", 0, 0.75),
    vestLime: metal("#c6e52b", 0, 0.75),
    navy: metal("#26364d", 0, 0.85),
    denim: metal("#3d5573", 0, 0.85),
    shirtBlue: metal("#7f9fc4", 0, 0.85),
    shirtGrey: metal("#5b6672", 0, 0.85),
    boot: metal("#3a2c22", 0, 0.7),
    hairDark: metal("#1d1714", 0, 0.7),
    hairBrown: metal("#4d3222", 0, 0.7),
    lips: metal("#a3614e", 0, 0.7),
    skinLight: metal("#e3b18f", 0, 0.65),
    skinTan: metal("#b87d58", 0, 0.65),
  };
}
export type Materials = ReturnType<typeof createMaterials>;

export function put<T extends Object3D>(parent: Object3D, object: T, [x, y, z]: Point = [0, 0, 0], [rx, ry, rz]: Point = [0, 0, 0]) {
  object.position.set(x, y, z);
  object.rotation.set(rx, ry, rz);
  parent.add(object);
  return object;
}

export function box(parent: Object3D, material: Material, [w, h, d]: Point, at?: Point, rotation?: Point, radius = 0.05) {
  const r = Math.min(radius, w / 2.1, h / 2.1, d / 2.1);
  const geometry = r < 0.02 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, r);
  return put(parent, new Mesh(geometry, material), at, rotation);
}

const AXES: Record<"x" | "y" | "z", Point> = { x: [0, 0, Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };

export function cylinder(parent: Object3D, material: Material, radius: number | [top: number, bottom: number], length: number, at?: Point, axis: "x" | "y" | "z" = "y", sides = 32) {
  const [top, bottom] = typeof radius === "number" ? [radius, radius] : radius;
  return put(parent, new Mesh(new CylinderGeometry(top, bottom, length, sides), material), at, AXES[axis]);
}

export function ring(parent: Object3D, material: Material, radius: number, tube: number, at?: Point, rotation?: Point) {
  return put(parent, new Mesh(new TorusGeometry(radius, tube, 10, 40), material), at, rotation);
}

/** A tank with dished ends. */
export function vessel(parent: Object3D, material: Material, radius: number, length: number, at: Point, axis: "x" | "y" = "y") {
  const group = put(parent, new Group(), at, AXES[axis]);
  cylinder(group, material, radius, length, [0, 0, 0], "y", 48);
  for (const side of [1, -1]) {
    const end = put(group, new Mesh(new SphereGeometry(radius, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2), material), [0, (side * length) / 2, 0], [side < 0 ? Math.PI : 0, 0, 0]);
    end.scale.y = 0.45;
  }
  return group;
}

/** A line through `points` with rounded corners. */
export function bentPath(points: Point[], bend = 0.28) {
  const corners = points.map((p) => new Vector3(...p));
  const path = new CurvePath<Vector3>();
  let from = corners[0];
  for (let i = 1; i < corners.length - 1; i++) {
    const corner = corners[i];
    const before = corner.clone().lerp(corners[i - 1], Math.min(bend / corner.distanceTo(corners[i - 1]), 0.5));
    const after = corner.clone().lerp(corners[i + 1], Math.min(bend / corner.distanceTo(corners[i + 1]), 0.5));
    path.add(new LineCurve3(from, before));
    path.add(new QuadraticBezierCurve3(before, corner, after));
    from = after;
  }
  path.add(new LineCurve3(from, corners[corners.length - 1]));
  return path;
}

export function pipe(parent: Object3D, material: Material, points: Point[], radius = 0.09, bend = 0.28) {
  return put(parent, new Mesh(new TubeGeometry(bentPath(points, bend), points.length * 16, radius, 14), material));
}

/** Marks an object that moves on its own, so `bake` keeps it separate. */
export function moving<T extends Object3D>(object: T) {
  object.userData.moving = true;
  return object;
}

// Merges everything that never moves against `owner` into one mesh per material: hundreds of small
// parts become a handful of draw calls.
export function bake(owner: Object3D) {
  owner.updateWorldMatrix(true, true);
  const inverse = new Matrix4().copy(owner.matrixWorld).invert();
  const parts = new Map<Material, Mesh[]>();
  const collect = (object: Object3D) => {
    for (const child of object.children) {
      if (child.userData.moving) {
        if (child instanceof Group) bake(child);
        else child.castShadow = true;
        continue;
      }
      if (child instanceof Mesh) parts.set(child.material, [...(parts.get(child.material) ?? []), child]);
      collect(child);
    }
  };
  collect(owner);
  for (const [material, meshes] of parts) {
    const geometries = meshes.map((mesh) => {
      const source: BufferGeometry = mesh.geometry;
      const geometry = source.index ? source.toNonIndexed() : source.clone();
      source.dispose();
      mesh.removeFromParent();
      return geometry.applyMatrix4(new Matrix4().multiplyMatrices(inverse, mesh.matrixWorld));
    });
    const merged = new Mesh(mergeGeometries(geometries), material);
    geometries.forEach((geometry) => geometry.dispose());
    merged.castShadow = !material.transparent;
    merged.receiveShadow = true;
    owner.add(merged);
  }
}

export const smooth = (value: number) => {
  const t = Math.min(Math.max(value, 0), 1);
  return t * t * (3 - 2 * t);
};
