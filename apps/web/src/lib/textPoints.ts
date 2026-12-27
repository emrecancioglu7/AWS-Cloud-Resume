/** The points inside the letters of an element's text, measured from its top left corner, found by
    drawing the text off-screen at twice the size. Null when it is hidden or wrapped onto two lines. */
export function sampleText(element: HTMLElement, text: string) {
  const style = getComputedStyle(element);
  const fontSize = parseFloat(style.fontSize);
  const { offsetWidth: width, offsetHeight: height } = element;
  if (!width || height > fontSize * 1.9) return null;
  const sheet = document.createElement("canvas");
  sheet.width = width * 2;
  sheet.height = height * 2;
  const ctx = sheet.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.scale(2, 2);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.textAlign = "center";
  const box = ctx.measureText(text);
  ctx.fillText(text, width / 2, height / 2 + (box.fontBoundingBoxAscent - box.fontBoundingBoxDescent) / 2);
  const { data } = ctx.getImageData(0, 0, sheet.width, sheet.height);
  const step = fontSize < 45 ? 1.1 : 1.5;
  const points: { x: number; y: number }[] = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (data[(Math.floor(y * 2) * sheet.width + Math.floor(x * 2)) * 4 + 3] > 110) points.push({ x, y });
    }
  }
  return { points, size: step + 0.4 };
}
