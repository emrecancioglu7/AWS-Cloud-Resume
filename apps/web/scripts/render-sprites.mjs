// Renders the plant's machines as pictures for the sections below the hero: src/scenes/plant/*.webp, one for
// the dark theme (night) and one for the light theme (day), and frames.json with their places.
// Run `npm run sprites` (needs Google Chrome) after a change to a model or to src/three/plant/sprites.ts;
// `npm run sprites -- cnc,press-back` renders only those.
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "vite";

const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const only = process.argv[2];
const target = new URL("../src/scenes/plant/", import.meta.url);
const cacheDir = await mkdtemp(path.join(tmpdir(), "sprites-"));
// The page sends its result here when it is ready
let receive;
const result = new Promise((resolve, reject) => {
  receive = resolve;
  setTimeout(() => reject(new Error("Chrome did not answer")), 120_000).unref();
});
const inbox = {
  name: "inbox",
  configureServer: ({ middlewares }) =>
    void middlewares.use("/result", async (req, res) => {
      const parts = [];
      for await (const part of req) parts.push(part);
      res.end();
      receive(JSON.parse(Buffer.concat(parts).toString()));
    }),
};
let browser;
const server = await createServer({ cacheDir, plugins: [inbox], logLevel: "error", server: { port: 5198, host: "127.0.0.1" }, optimizeDeps: { include: ["three", "three/examples/jsm/geometries/RoundedBoxGeometry.js", "three/examples/jsm/utils/BufferGeometryUtils.js"], entries: [] } });
try {
  await server.listen();
  const url = `http://127.0.0.1:${server.config.server.port}/scripts/sprites.html${only ? `?only=${only}` : ""}`;
  browser = spawn(chrome, ["--headless=new", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", `--user-data-dir=${cacheDir}/chrome`, "--remote-debugging-port=0", url], { stdio: "ignore" });
  const { pictures, error } = await result;
  if (error) throw new Error(error);
  await mkdir(target, { recursive: true });
  const framesFile = new URL("frames.json", target);
  const frames = only ? JSON.parse(await readFile(framesFile, "utf8")) : {};
  let bytes = 0;
  for (const { name, theme, frame, data } of pictures) {
    const picture = Buffer.from(data, "base64");
    bytes += picture.length;
    frames[name] = frame;
    await writeFile(new URL(`${name}-${theme}.webp`, target), picture);
  }
  await writeFile(framesFile, `${JSON.stringify(frames, null, 2)}\n`);
  console.log(`wrote ${Object.keys(frames).length} pictures for both themes, ${Math.round(bytes / 1024)} kB`);
} finally {
  if (browser) {
    const closed = new Promise((resolve) => browser.once("exit", resolve));
    browser.kill();
    await closed;
  }
  await server.close();
  await rm(cacheDir, { recursive: true, force: true, maxRetries: 5 });
}
