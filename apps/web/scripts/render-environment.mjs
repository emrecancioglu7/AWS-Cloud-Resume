// Renders src/three/environment.webp, the reflections on the 3D plant's steel and paint. Working them
// out in the visitor's browser froze the page for most of a second, so they ship as a picture.
// Run `npm run environment` (needs Google Chrome) only after a change to scripts/environment.html.
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { createServer } from "vite";

const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const cacheDir = await mkdtemp(path.join(tmpdir(), "environment-"));
const server = await createServer({ cacheDir, server: { port: 5199, host: "127.0.0.1" }, optimizeDeps: { include: ["three", "three/examples/jsm/environments/RoomEnvironment.js"], entries: [] } });
try {
  await server.listen();
  const url = `http://127.0.0.1:${server.config.server.port}/scripts/environment.html`;
  const { stdout } = await promisify(execFile)(chrome, ["--headless=new", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", `--user-data-dir=${cacheDir}/chrome`, "--virtual-time-budget=20000", "--dump-dom", url], { maxBuffer: 1 << 26, timeout: 60000 });
  const data = stdout.match(/data:image\/webp;base64,([^<"]+)</)?.[1];
  if (!data) throw new Error("Chrome did not render the environment");
  await writeFile(new URL("../src/three/environment.webp", import.meta.url), Buffer.from(data, "base64"));
  console.log("wrote src/three/environment.webp,", stdout.match(/brightest=\S+ error=\d+/)?.[0]);
} finally {
  await server.close();
  await rm(cacheDir, { recursive: true, force: true });
}
