import { CompressedCubeTexture, type CompressedTextureMipmap, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat } from "three";

/** The picture: six faces of this size side by side, and below them smaller, blurrier levels. */
export const ENVIRONMENT_SIZE = 256;
export const ENVIRONMENT_LEVELS = 6;
/** The brightest light it can hold; each channel stores the cube root of its share of it. */
export const ENVIRONMENT_MAX = 64;

/** Reflections for the plant's steel and paint, rendered beforehand by `npm run environment`. */
export async function loadEnvironment(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Environment: ${response.status}`);
  const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const light = Uint16Array.from({ length: 256 }, (_, level) => DataUtils.toHalfFloat((level / 255) ** 3 * ENVIRONMENT_MAX));
  const opaque = DataUtils.toHalfFloat(1);
  const faces = Array.from({ length: 6 }, () => ({ width: ENVIRONMENT_SIZE, height: ENVIRONMENT_SIZE, mipmaps: [] as CompressedTextureMipmap[] }));
  let top = 0;
  for (let level = 0; level < ENVIRONMENT_LEVELS; level++) {
    const size = ENVIRONMENT_SIZE >> level;
    faces.forEach(({ mipmaps }, i) => {
      const { data } = ctx.getImageData(i * size, top, size, size);
      const pixels = new Uint16Array(data.length);
      for (let k = 0; k < data.length; k++) pixels[k] = k % 4 === 3 ? opaque : light[data[k]];
      mipmaps.push({ data: pixels as unknown as CompressedTextureMipmap["data"], width: size, height: size });
    });
    top += size;
  }
  // "Compressed" is three.js's name for cube textures that bring their own levels; this one isn't.
  const texture = new CompressedCubeTexture(faces as never, RGBAFormat as never, HalfFloatType);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.colorSpace = NoColorSpace;
  texture.needsUpdate = true;
  return Object.assign(texture, { isPMREMTexture: true }); // already filtered for every roughness
}
