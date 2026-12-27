import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, type Curve, Group, Mesh, NormalBlending, Points, PointsMaterial, ShaderMaterial, Sprite, SpriteMaterial, SRGBColorSpace, TubeGeometry, Vector3 } from "three";
import { cssColor } from "../support";
import { smooth } from "./parts";
import { type Alert, TAIL } from "./story";

type Stream = { curve: Curve<Vector3>; kind: "data" | "command"; radius: number; pulses: number; speed: number; isMain?: boolean; /** Second in which the line draws itself */ startAt?: number; /** Goes down when the plant is cut off from the outside */ isBeyondEdge?: boolean };

const HEAD_SAMPLES = 160;

const vertexShader = `
varying float vAlong;
varying float vDepth;
void main() {
  vAlong = uv.x;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}`;
// A faint line with pulses of light running along it, each with a fading tail. It is drawn up to uGrow.
// With uHead set (0 and up) it is instead dark but for one long flash whose tip is there.
const fragmentShader = `
uniform vec3 uColor;
uniform float uHead, uTail, uGrow, uTime, uPulses, uSpeed, uFar, uBase, uStrength;
varying float vAlong;
varying float vDepth;
void main() {
  float wave = fract(vAlong * uPulses - uTime * uSpeed);
  float pulse = pow(wave, 7.0) * smoothstep(1.0, 0.985, wave);
  float ends = smoothstep(0.0, 0.03, vAlong) * smoothstep(1.0, 0.97, vAlong) * step(vAlong, uGrow);
  if (uHead >= 0.0) pulse = smoothstep(uHead - uTail, uHead, vAlong) * step(vAlong, uHead);
  gl_FragColor = vec4(uColor, (uBase + pulse) * uStrength * ends * (1.0 - smoothstep(uFar * 0.55, uFar, vDepth) * 0.8));
  #include <colorspace_fragment>
}`;

export function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.2, "rgba(255,255,255,.6)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

const lineMaterial = (values: { pulses: number; speed: number; far: number; strength: number; head?: number }) =>
  new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new Color() },
      uTime: { value: 0 },
      uPulses: { value: values.pulses },
      uSpeed: { value: values.speed },
      uFar: { value: values.far },
      uBase: { value: 0.16 },
      uStrength: { value: values.strength },
      uGrow: { value: 1 },
      uHead: { value: values.head ?? -1 },
      uTail: { value: TAIL },
    },
  });

/** One bright signal that travels along several of the flow's lines in a row. */
export function createSignal(paths: Vector3[][], color: string) {
  const group = new Group();
  const points = paths.flatMap((path) => path.filter((_, i) => i % 8 === 0));
  const curve = new CatmullRomCurve3(points.filter((point, i) => !i || point.distanceTo(points[i - 1]) > 0.05), false, "centripetal");
  curve.arcLengthDivisions = 500;
  const material = lineMaterial({ pulses: 1, speed: 0, far: 220, strength: 1.3, head: 2 });
  material.uniforms.uBase.value = 0;
  group.add(new Mesh(new TubeGeometry(curve, 300, 0.17, 8), material));
  const texture = glowTexture();
  const tip = new Sprite(new SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false, opacity: 0 }));
  group.add(tip);
  return {
    group,
    /** `along` as given by signalAt(); without it nothing shows. */
    update(time: number, along: number | null) {
      material.uniforms.uHead.value = along ?? 2;
      const isOnTheWay = along !== null && along < 1;
      tip.material.opacity = isOnTheWay ? 1 : 0;
      if (!isOnTheWay) return;
      curve.getPointAt(along, tip.position);
      tip.scale.setScalar(2.6 + Math.sin(time * 12) * 0.4);
    },
    applyTheme(isLight: boolean) {
      material.uniforms.uColor.value.set(cssColor(color));
      tip.material.color.set(cssColor(color));
      material.blending = tip.material.blending = isLight ? NormalBlending : AdditiveBlending;
      tip.material.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
      material.dispose();
      tip.material.dispose();
    },
  };
}

/** Light pulses along curves: measurements to the hub, commands back. */
export function createDataFlow(streams: Stream[], strength = 1) {
  const group = new Group();
  const texture = glowTexture();
  const lines = streams.map(({ curve, kind, radius, pulses, speed, isMain = false, startAt = -10, isBeyondEdge = false }) => {
    const material = lineMaterial({ pulses, speed, far: isMain ? 220 : 110, strength });
    group.add(new Mesh(new TubeGeometry(curve, 120, radius, 8), material));
    return { material, kind, pulses, speed, isMain, startAt, isBeyondEdge, color: new Color(), path: curve.getSpacedPoints(HEAD_SAMPLES) };
  });

  // A soft glow on the head of every pulse
  const heads = (["data", "command"] as const).map((kind) => {
    const own = lines.filter((line) => line.kind === kind);
    const positions = new Float32Array(own.reduce((sum, line) => sum + line.pulses, 0) * 3);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    const material = new PointsMaterial({ map: texture, size: kind === "data" ? 0.75 : 0.5, transparent: true, depthWrite: false });
    const points = new Points(geometry, material);
    points.frustumCulled = false;
    group.add(points);
    return { own, positions, geometry, material, kind };
  });

  const broken = new Color();
  return {
    group,
    /** The points of one line, in the order of `streams` */
    pathOf: (index: number) => lines[index].path,
    /** `calm` from 0 to 1 dims the everyday traffic while something important is under way;
        `outage` from 0 to 1 empties the lines beyond the edge and turns them red. */
    update(time: number, calm = 0, outage = 0) {
      for (const { material, startAt, isBeyondEdge, color } of lines) {
        if (isBeyondEdge) {
          material.uniforms.uColor.value.lerpColors(color, broken, outage);
          material.uniforms.uHead.value = outage > 0.5 ? 2 : -1;
        }
        material.uniforms.uTime.value = time;
        material.uniforms.uGrow.value = smooth((time - startAt) / 0.8);
        material.uniforms.uStrength.value = strength * (1 - calm * 0.65);
      }
      for (const { material } of heads) material.opacity = 1 - calm * 0.75;
      for (const { own, positions, geometry } of heads) {
        let offset = 0;
        for (const { material, pulses, speed, path, isBeyondEdge } of own) {
          const reach = isBeyondEdge && outage > 0.5 ? -1 : material.uniforms.uGrow.value;
          for (let k = 0; k < pulses; k++) {
            const along = (((k + time * speed) / pulses) % 1) * HEAD_SAMPLES;
            const i = Math.min(Math.floor(along), HEAD_SAMPLES - 1);
            const share = along - i;
            const a = path[i];
            const b = path[i + 1];
            positions[offset++] = a.x + (b.x - a.x) * share;
            // (below the floor while the line hasn't been drawn that far, or is down)
            positions[offset++] = along / HEAD_SAMPLES > reach ? -50 : a.y + (b.y - a.y) * share;
            positions[offset++] = a.z + (b.z - a.z) * share;
          }
        }
        geometry.attributes.position.needsUpdate = true;
      }
    },
    applyTheme(isLight: boolean) {
      const colors = { data: cssColor("--color-accent"), command: cssColor("--color-info") };
      // Additive glow would wash out to white on the light theme
      const blending = isLight ? NormalBlending : AdditiveBlending;
      broken.set(cssColor("--color-danger"));
      for (const { material, kind, isMain, color } of lines) {
        material.uniforms.uColor.value.copy(color.set(colors[kind]));
        material.uniforms.uBase.value = (isLight ? 0.3 : 0.16) * (isMain ? 2.4 : 1);
        material.blending = blending;
      }
      for (const { material, kind } of heads) {
        material.color.set(colors[kind]);
        material.blending = blending;
        material.needsUpdate = true;
      }
    },
    dispose() {
      texture.dispose();
      for (const { material } of [...lines, ...heads]) material.dispose();
    },
  };
}

export type Reading = { letters: string; loop: string; unit: string | { en: string; tr: string }; base: number; swing: number; digits: number };

export const TAG_WIDTH = 384;
const TAG_HEIGHT = 128;
const CAPTION_HEIGHT = 46;

const TRACE_S = 9;

/** Shows a pallet's identity for a few seconds after the gate has read its label; a faulty one keeps it. */
export function createTraceTag(scale: number) {
  const { sprite, ctx, material, refresh, dispose } = createPlate(scale);
  let shownAt = -Infinity;
  let isKept = false;
  sprite.visible = false;
  return {
    sprite,
    /** Seconds since the label was read */
    ageAt: (time: number) => time - shownAt,
    show(id: string, time: number, isFaulty = false) {
      shownAt = time;
      isKept = isFaulty;
      const accent = cssColor(isFaulty ? "--color-danger" : "--color-accent");
      ctx.clearRect(0, 0, TAG_WIDTH, TAG_HEIGHT);
      ctx.fillStyle = cssColor("--color-surface");
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(4, 14, TAG_WIDTH - 8, 100, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = cssColor("--color-text");
      for (const [x, y] of [[26, 38], [58, 38], [26, 70]]) {
        ctx.fillRect(x, y, 24, 24);
        ctx.clearRect(x + 5, y + 5, 14, 14);
        ctx.fillRect(x + 8, y + 8, 8, 8);
      }
      for (const [x, y] of [[58, 70], [74, 78], [62, 86], [74, 70]]) ctx.fillRect(x, y, 8, 8);
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(id, 102, 80);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 8;
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.beginPath();
      if (isFaulty) {
        ctx.moveTo(326, 50);
        ctx.lineTo(354, 78);
        ctx.moveTo(354, 50);
        ctx.lineTo(326, 78);
      } else {
        ctx.moveTo(322, 66);
        ctx.lineTo(335, 80);
        ctx.lineTo(358, 50);
      }
      ctx.stroke();
      refresh();
    },
    /** Lets the identity of a faulty pallet fade as well */
    release(time: number) {
      if (isKept) shownAt = time - TRACE_S + 1;
      isKept = false;
    },
    update(time: number, over: Vector3) {
      const age = isKept ? Math.min(time - shownAt, 1) : time - shownAt;
      sprite.visible = age < TRACE_S;
      material.opacity = Math.min(age / 0.25, (TRACE_S - age) / 0.6, 1);
      sprite.position.set(over.x, 2.9, over.z);
    },
    dispose,
  };
}

/** A name plate for a stop on the data's way, such as the cloud. */
export function createLabel(texts: { en: string; tr: string }, scale: number) {
  const { sprite, ctx, refresh, dispose } = createPlate(scale);
  return {
    sprite,
    draw(instead = texts) {
      const text = instead[document.documentElement.lang === "tr" ? "tr" : "en"];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, TAG_WIDTH, TAG_HEIGHT);
      ctx.textAlign = "center";
      ctx.font = '700 46px "Space Grotesk", sans-serif';
      ctx.lineJoin = "round";
      ctx.lineWidth = 12;
      ctx.strokeStyle = cssColor("--color-bg"); // keeps the text readable over lines
      ctx.strokeText(text, TAG_WIDTH / 2, 80, TAG_WIDTH - 14);
      ctx.fillStyle = cssColor("--color-text");
      ctx.fillText(text, TAG_WIDTH / 2, 80, TAG_WIDTH - 14);
      refresh();
    },
    dispose,
  };
}

export function createPlate(scale: number, height = TAG_HEIGHT) {
  const canvas = document.createElement("canvas");
  canvas.width = TAG_WIDTH;
  canvas.height = height;
  // Kept in ordinary memory: handing it to WebGL is then a plain copy instead of a wait for the graphics card
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const material = new SpriteMaterial({ map: texture, transparent: true, depthWrite: false, fog: false, toneMapped: false });
  const sprite = new Sprite(material);
  sprite.scale.set(scale * 3, (scale * height) / TAG_HEIGHT, 1);
  sprite.renderOrder = 2; // above the data lines that start behind it
  return {
    sprite,
    ctx,
    material,
    refresh: () => {
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
      material.dispose();
    },
  };
}

const READING_S = 2.8;

/** A floating instrument tag: the round P&ID symbol plus a (made-up) value. It stays still until the
    visitor turns to its machine; then it is live and takes turns showing the different measurements.
    The dots say how many there are. Above it stands
    the industry this kind of machine is typical for. */
export function createTag(sector: { en: string; tr: string }, readings: Reading[], scale: number, alertGrowth: number) {
  const { sprite, ctx, refresh, dispose } = createPlate(scale, TAG_HEIGHT + CAPTION_HEIGHT);
  let liveSince: number | null = null;
  const indexAt = (time: number) => (liveSince === null ? 0 : Math.floor((time - liveSince) / READING_S) % readings.length);
  let shown = -1;
  let alpha = 1; // of the changing part; the industry and the frame stay put
  let alert: Alert | undefined;

  const draw = (time: number) => {
    shown = indexAt(time);
    const { letters, loop, unit, base, swing, digits } = readings[shown];
    const [accent, text, muted, surface] = [alert?.color ?? "--color-accent", "--color-text", "--color-text-muted", "--color-surface"].map(cssColor);
    const value = liveSince === null ? base : base + Math.sin(time * 0.9 + base) * swing * 0.7 + Math.sin(time * 2.3) * swing * 0.3;
    const lang = document.documentElement.lang === "tr" ? "tr" : "en";
    const locale = lang === "tr" ? "tr-TR" : "en-US";
    const unitText = typeof unit === "string" ? unit : unit[lang];
    const label = value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    const valueFont = '700 50px "Space Grotesk", sans-serif';
    const unitFont = "500 28px Inter, sans-serif";
    ctx.font = valueFont;
    const labelWidth = ctx.measureText(label).width;
    ctx.font = unitFont;
    const width = alert ? TAG_WIDTH - 6 : Math.min(126 + labelWidth + 10 + ctx.measureText(unitText).width + 34, TAG_WIDTH - 6);
    const left = (TAG_WIDTH - width) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, TAG_WIDTH, TAG_HEIGHT + CAPTION_HEIGHT);
    ctx.textAlign = "center";
    ctx.font = '700 33px "Space Grotesk", sans-serif';
    ctx.lineJoin = "round";
    ctx.lineWidth = 9;
    ctx.strokeStyle = cssColor("--color-bg"); // keeps the caption readable over machines and lines
    ctx.strokeText(sector[lang], TAG_WIDTH / 2, 33, TAG_WIDTH - 8);
    ctx.fillStyle = text;
    ctx.fillText(sector[lang], TAG_WIDTH / 2, 33, TAG_WIDTH - 8);
    ctx.translate(left, CAPTION_HEIGHT);
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = surface;
    ctx.beginPath();
    ctx.roundRect(3, 3, width - 6, TAG_HEIGHT - 6, 61);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = accent;
    ctx.lineWidth = alert ? 7 : 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(64, 64, 44, 0, Math.PI * 2);
    if (alert) {
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = surface;
      ctx.font = '700 46px "Space Grotesk", sans-serif';
      ctx.fillText(alert.icon, 64, 80);
      ctx.textAlign = "left";
      ctx.fillStyle = text;
      ctx.font = '700 34px "Space Grotesk", sans-serif';
      ctx.fillText(alert.text[lang], 122, 76, width - 146);
      refresh();
      return;
    }
    ctx.moveTo(20, 64);
    ctx.lineTo(108, 64);
    ctx.stroke();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.fillStyle = text;
    ctx.font = `700 ${letters.length > 2 ? 25 : 28}px "Space Grotesk", sans-serif`;
    ctx.fillText(letters, 64, 54);
    ctx.font = '600 24px "Space Grotesk", sans-serif';
    ctx.fillText(loop, 64, 92);
    ctx.textAlign = "left";
    ctx.font = valueFont;
    ctx.fillText(label, 126, 76);
    ctx.fillStyle = muted;
    ctx.font = unitFont;
    ctx.fillText(unitText, 126 + labelWidth + 10, 76);
    ctx.globalAlpha = 1;
    readings.forEach((_, i) => {
      ctx.fillStyle = i === shown ? accent : muted;
      ctx.globalAlpha = i === shown ? 1 : 0.45;
      ctx.beginPath();
      ctx.arc(132 + i * 18, 103, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    refresh();
  };
  return {
    sprite,
    draw,
    /** Shows a message instead of the values, until called without one. */
    setAlert(next: Alert | undefined, time: number) {
      alert = next;
      sprite.scale.set(scale * 3, (scale * (TAG_HEIGHT + CAPTION_HEIGHT)) / TAG_HEIGHT, 1).multiplyScalar(next ? alertGrowth : 1);
      alpha = 1;
      draw(time);
    },
    setLive(isLive: boolean, time: number) {
      liveSince = isLive ? time : null;
      alpha = 1;
      draw(time);
    },
    /** Every frame: fades the value out and in around each change of measurement. */
    update(time: number) {
      if (alert || liveSince === null) return;
      const age = (time - liveSince) % READING_S;
      const next = Math.min(age / 0.25, (READING_S - age) / 0.25, 1);
      if (next === alpha && indexAt(time) === shown) return;
      alpha = next;
      draw(time);
    },
    dispose,
  };
}
