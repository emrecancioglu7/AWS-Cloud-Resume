import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { box, moving, put, type Materials } from "./parts";

const W = 840;
const H = 400;
const GREEN = "#34d399";
const BLUE = "#60a5fa";
const AMBER = "#fbbf24";
const RED = "#f87171";
const DIM = "#33424d";

const texts = {
  production: { en: ["Production", "Quality"], tr: ["Üretim", "Kalite"] },
  energy: { en: ["Energy", "Machine health"], tr: ["Enerji", "Makine sağlığı"] },
};

type Draw = (ctx: CanvasRenderingContext2D, time: number, measurements: number[]) => void;

// Left half: OEE ring and hourly output. Right half: a control chart with its limits.
const production: Draw = (ctx, time, measurements) => {
  const oee = 0.84 + Math.sin(time * 0.4) * 0.03;
  ctx.lineWidth = 26;
  ctx.strokeStyle = DIM;
  ctx.beginPath();
  ctx.arc(120, 200, 66, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = GREEN;
  ctx.beginPath();
  ctx.arc(120, 200, 66, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * oee);
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.font = '700 44px "Space Grotesk", sans-serif';
  ctx.fillText(String(Math.round(oee * 100)), 120, 215);
  for (let i = 0; i < 6; i++) {
    const height = 90 + Math.sin(i * 1.9 + Math.floor(time / 3)) * 45;
    ctx.fillStyle = i === 5 ? BLUE : GREEN;
    ctx.fillRect(222 + i * 30, 290 - height, 20, height);
  }
  [GREEN, GREEN, AMBER, GREEN, GREEN, RED, GREEN, GREEN].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(40 + i * 46, 330, 36, 26);
  });
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  for (const [y, color] of [[120, RED], [300, RED], [210, DIM]] as const) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(450, y);
    ctx.lineTo(800, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.lineWidth = 6;
  ctx.strokeStyle = GREEN;
  ctx.beginPath();
  // The same measurements as on the chart at the process skid; the limits are at 3
  const points = measurements.map((value, i) => ({ x: 450 + (i / (measurements.length - 1)) * 350, y: 210 - Math.min(value, 3.9) * 30, isOut: Math.abs(value) > 3 }));
  for (const { x, y } of points) ctx.lineTo(x, y);
  ctx.stroke();
  ctx.fillStyle = RED;
  for (const { x, y, isOut } of points) if (isOut) ctx.fillRect(x - 8, y - 8, 16, 16);
};

// Left half: consumption against its forecast. Right half: one tile per machine.
const energy: Draw = (ctx, time) => {
  const curve = (i: number) => 230 - Math.sin((i + time * 0.8) * 0.45) * 48 - Math.sin((i + time * 0.8) * 1.3) * 16;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) ctx.lineTo(40 + i * 17.5, curve(i));
  ctx.lineWidth = 6;
  ctx.strokeStyle = BLUE;
  ctx.stroke();
  ctx.lineTo(390, 350);
  ctx.lineTo(40, 350);
  ctx.fillStyle = "rgba(96,165,250,.25)";
  ctx.fill();
  ctx.setLineDash([12, 9]);
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) ctx.lineTo(40 + i * 17.5, curve(i + 1.2) - 26);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 15; i++) {
    const wear = Math.sin(i * 2.7 + Math.floor(time / 4) * 0.5);
    ctx.fillStyle = wear > 0.93 ? RED : wear > 0.7 ? AMBER : GREEN;
    ctx.globalAlpha = 0.55 + Math.abs(wear) * 0.45;
    ctx.fillRect(452 + (i % 5) * 70, 110 + Math.floor(i / 5) * 84, 58, 70);
  }
  ctx.globalAlpha = 1;
};

/** A large wall screen with live (made-up) charts. */
export function createDashboard(m: Materials, kind: "production" | "energy") {
  const group = new Group();
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })! /* see createPlate in dataFlow.ts */;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  box(group, m.dark, [10.9, 5.4, 0.3], [0, 3.5, 0], undefined, 0.1);
  for (const x of [-4, 4]) box(group, m.dark, [0.3, 1, 0.9], [x, 0.5, -0.1]);
  const screen = new MeshBasicMaterial({ map: texture, fog: false, toneMapped: false });
  put(group, moving(new Mesh(new PlaneGeometry(10.5, 5), screen)), [0, 3.5, 0.17]);
  return {
    group,
    screen,
    draw(time: number, measurements: number[]) {
      ctx.fillStyle = "#0a1218";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#111d25";
      for (const x of [16, 428]) ctx.fillRect(x, 16, 396, H - 32);
      ctx.fillStyle = "#e6eef2";
      ctx.textAlign = "left";
      ctx.font = '700 38px "Space Grotesk", sans-serif';
      texts[kind][document.documentElement.lang === "tr" ? "tr" : "en"].forEach((title, i) => ctx.fillText(title, 40 + i * 412, 66));
      (kind === "production" ? production : energy)(ctx, time, measurements);
      texture.needsUpdate = true;
    },
  };
}
