import { AdditiveBlending, Color, type Group, Mesh, NormalBlending, type Object3D, ShaderMaterial, SphereGeometry } from "three";

const vertexShader = `
varying vec3 vNormal;
varying vec3 vToEye;
varying float vHeight;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalMatrix * normal;
  vToEye = -view.xyz;
  vHeight = (modelMatrix * vec4(position, 1.0)).y;
  gl_Position = projectionMatrix * view;
}`;
// Light that only shows at the edges of a shape, with fine lines running up it
const fragmentShader = `
uniform vec3 uColor;
uniform float uOpacity, uTime, uLines, uFill;
varying vec3 vNormal;
varying vec3 vToEye;
varying float vHeight;
void main() {
  float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vToEye))), 1.6);
  float lines = 0.75 + 0.25 * sin(vHeight * uLines - uTime * 5.0);
  gl_FragColor = vec4(uColor, (uFill + rim) * lines * uOpacity);
  #include <colorspace_fragment>
}`;

function createHologram(lines: number, fill: number) {
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: new Color() }, uOpacity: { value: 0 }, uTime: { value: 0 }, uLines: { value: lines }, uFill: { value: fill } },
  });
  return {
    material,
    set(time: number, opacity: number, color: Color) {
      material.uniforms.uTime.value = time;
      material.uniforms.uOpacity.value = opacity;
      material.uniforms.uColor.value.copy(color);
    },
    applyTheme(isLight: boolean) {
      material.blending = isLight ? NormalBlending : AdditiveBlending; // glow would wash out on the light theme
      material.uniforms.uFill.value = isLight ? fill * 0.6 : fill;
      material.needsUpdate = true;
    },
  };
}

/** The digital twin: the same machine made of light. It shares the machine's shapes and copies its movements.
    `without` are parts that don't belong to the machine, such as the person beside it. */
export function createTwin(machine: Group, without: Object3D[]) {
  const { material, set, applyTheme } = createHologram(16, 0.16);
  const pairs: [from: Object3D, to: Object3D][] = [];
  const copy = (from: Object3D): Object3D => {
    const to = from.clone(false);
    if (to instanceof Mesh) {
      to.material = material;
      to.castShadow = to.receiveShadow = false;
      to.renderOrder = 3;
    }
    for (const child of from.children) {
      if (without.includes(child)) continue;
      const twin = copy(child);
      pairs.push([child, twin]);
      to.add(twin);
    }
    return to;
  };
  const group = copy(machine) as Group;
  return {
    group,
    applyTheme,
    update(time: number, opacity: number, color: Color) {
      set(time, opacity, color);
      for (const [from, to] of pairs) {
        to.position.copy(from.position);
        to.quaternion.copy(from.quaternion);
        to.scale.copy(from.scale);
      }
    },
  };
}

/** A dome of light that keeps strangers out */
export function createShield(radius: number) {
  const { material, set, applyTheme } = createHologram(7, 0.1);
  const mesh = new Mesh(new SphereGeometry(radius, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), material);
  mesh.renderOrder = 3;
  return { mesh, update: set, applyTheme };
}
