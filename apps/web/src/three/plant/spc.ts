import { cssColor } from "../support";
import { createPlate, TAG_WIDTH } from "./dataFlow";
import { SPC_LIMIT } from "./story";

const HEIGHT = 216;
const TOP = 58;
const BOTTOM = 198;
const RIGHT = TAG_WIDTH - 20;

const texts = { en: { upper: "UCL", lower: "LCL" }, tr: { upper: "ÜKL", lower: "AKL" } };

/** A control chart that opens beside a machine's tag while its quality is out of hand. */
export function createSpcChart(scale: number) {
  const { sprite, ctx, material, refresh, dispose } = createPlate(scale, HEIGHT);
  material.opacity = 0;
  material.depthTest = false; // in front of the machine, never cut by it
  sprite.renderOrder = 3;
  return {
    sprite,
    material,
    draw({ values, cpk }: { values: number[]; cpk: number }) {
      const lang = document.documentElement.lang === "tr" ? "tr" : "en";
      const [accent, danger, text, muted, surface] = ["--color-accent", "--color-danger", "--color-text", "--color-text-muted", "--color-surface"].map(cssColor);
      const heightOf = (value: number) => (TOP + BOTTOM) / 2 - (Math.max(Math.min(value, 5), -5) / 5) * ((BOTTOM - TOP) / 2);
      ctx.clearRect(0, 0, TAG_WIDTH, HEIGHT);
      ctx.fillStyle = surface;
      ctx.strokeStyle = cpk < 1.33 ? danger : accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(3, 3, TAG_WIDTH - 6, HEIGHT - 6, 24);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 28px "Space Grotesk", sans-serif';
      ctx.fillStyle = text;
      ctx.textAlign = "left";
      ctx.fillText("SPC", 22, 40);
      ctx.textAlign = "right";
      ctx.fillStyle = cpk < 1.33 ? danger : accent;
      const digits = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
      ctx.fillText(`Cpk ${cpk.toLocaleString(lang === "tr" ? "tr-TR" : "en-US", digits)}`, RIGHT, 40);
      // Target and control limits
      ctx.textAlign = "left";
      ctx.font = "600 20px Inter, sans-serif";
      ctx.lineWidth = 2.5;
      for (const [value, label] of [[SPC_LIMIT, texts[lang].upper], [0, ""], [-SPC_LIMIT, texts[lang].lower]] as const) {
        const y = heightOf(value);
        ctx.strokeStyle = value ? danger : muted;
        ctx.setLineDash(value ? [10, 7] : []);
        ctx.globalAlpha = value ? 0.9 : 0.4;
        ctx.beginPath();
        ctx.moveTo(74, y);
        ctx.lineTo(RIGHT, y);
        ctx.stroke();
        ctx.fillStyle = muted;
        ctx.globalAlpha = 1;
        ctx.fillText(label, 20, y + 7);
      }
      ctx.setLineDash([]);
      const at = values.map((value, i) => ({ x: 80 + (i / (values.length - 1)) * (RIGHT - 88), y: heightOf(value), isOut: Math.abs(value) > SPC_LIMIT }));
      ctx.lineWidth = 3;
      ctx.strokeStyle = accent;
      ctx.beginPath();
      for (const { x, y } of at) ctx.lineTo(x, y);
      ctx.stroke();
      for (const { x, y, isOut } of at) {
        ctx.fillStyle = isOut ? danger : accent;
        ctx.beginPath();
        ctx.arc(x, y, isOut ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      refresh();
    },
    dispose,
  };
}
