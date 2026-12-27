// Renders the share image of every article (public/og/<slug>.png, 1200×630) from its moving cover.
// Run `npm run article-images` (needs Google Chrome) after adding an article or changing a cover or a seoTitle;
// `npm run article-images -- <slug>` renders only that one.
import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { createServer } from "vite";
import { articles } from "../src/data/articles.ts";

const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const only = process.argv[2];
const cacheDir = await mkdtemp(path.join(tmpdir(), "article-images-"));
const server = await createServer({ cacheDir, logLevel: "error", server: { port: 5197, host: "127.0.0.1" } });
try {
  await server.listen();
  for (const slug of articles.flatMap(({ en, tr }) => [en.slug, tr.slug]).filter((slug) => !only || slug === only)) {
    const out = fileURLToPath(new URL(`../public/og/${slug}.png`, import.meta.url));
    const url = `http://127.0.0.1:${server.config.server.port}/scripts/article-images.html?slug=${slug}`;
    await promisify(execFile)(
      chrome,
      ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", `--user-data-dir=${cacheDir}/${slug}`, "--virtual-time-budget=15000", "--window-size=1200,630", `--screenshot=${out}`, url],
      { timeout: 60_000 },
    );
    console.log(`wrote ${out}`);
  }
} finally {
  await server.close();
  await rm(cacheDir, { recursive: true, force: true, maxRetries: 5 });
}
