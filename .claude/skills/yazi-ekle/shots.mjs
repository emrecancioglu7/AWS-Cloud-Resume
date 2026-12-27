// Takes pictures of every moving picture on the given pages, on a desktop and a phone, with headless Chrome.
//   node shots.mjs <base address> <output folder> <dark|light|reduce> <path> [<path> ...]
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const [base, out, mode, ...paths] = process.argv.slice(2);
if (!paths.length || !["dark", "light", "reduce"].includes(mode)) throw new Error("Usage: shots.mjs <base address> <output folder> <dark|light|reduce> <path> ...");
mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const chrome = spawn(process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${mkdtempSync(path.join(tmpdir(), "shots-"))}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
process.on("exit", () => chrome.kill());
const host = await new Promise((resolve) => {
  let log = "";
  chrome.stderr.on("data", (data) => {
    const found = (log += data).match(/ws:\/\/([^/\s]+)/);
    if (found) resolve(found[1]);
  });
});

async function openTab() {
  const { webSocketDebuggerUrl } = await (await fetch(`http://${host}/json/new?about:blank`, { method: "PUT" })).json();
  const socket = new WebSocket(webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  const waiting = new Map();
  const errors = new Set();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) waiting.get(message.id)?.(message.result);
    if (message.method === "Runtime.exceptionThrown") errors.add(message.params.exceptionDetails.exception?.description ?? "exception");
    if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") errors.add(message.params.args.map((arg) => arg.value ?? arg.description).join(" ").slice(0, 300));
  };
  const send = (method, params = {}) => new Promise((resolve) => (waiting.set(++id, resolve), socket.send(JSON.stringify({ id, method, params }))));
  const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true }))?.result?.value;
  await send("Page.enable");
  await send("Runtime.enable");
  return { send, evaluate, errors };
}

let hasProblem = false;
await Promise.all(
  paths.flatMap((page) => [1280, 390].map((width) => [page, width])).map(async ([page, width]) => {
    const { send, evaluate, errors } = await openTab();
    await send("Emulation.setDeviceMetricsOverride", { width, height: width < 500 ? 844 : 900, deviceScaleFactor: 1, mobile: width < 500 });
    await send("Emulation.setFocusEmulationEnabled", { enabled: true });
    if (mode === "reduce") await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("theme", "${mode === "light" ? "light" : "dark"}")` });
    await send("Page.navigate", { url: base + page });
    await sleep(3500);
    const count = (await evaluate('document.querySelectorAll(".scene").length')) ?? 0;
    if (!count) errors.add("no moving picture found");
    for (let i = 0; i < count; i++) {
      const scene = `document.querySelectorAll(".scene")[${i}]`;
      const room = await evaluate(`(() => { const height = ${scene}.offsetHeight; ${scene}.scrollIntoView({ block: "center", behavior: "instant" }); return height; })()`);
      for (const moment of i === 0 || mode === "reduce" ? [0] : [0, 1, 2]) {
        await sleep(moment ? 4500 : 3000);
        const { overflow, ...clip } = await evaluate(`(() => { const box = ${scene}.getBoundingClientRect(); return { x: box.x + scrollX, y: box.y + scrollY, width: box.width, height: box.height, overflow: document.documentElement.scrollWidth - innerWidth }; })()`);
        if (moment === 0) console.log(`${page} ${width}px, picture ${i}: room ${room}, needs ${Math.round(clip.height)}, overflow ${overflow}`);
        if (overflow > 0 || Math.abs(clip.height - room) > 1) hasProblem = true;
        const { data } = await send("Page.captureScreenshot", { captureBeyondViewport: clip.height > 700, clip: { ...clip, scale: 1 } });
        writeFileSync(path.join(out, `${mode}-${page.split("/").at(-1)}-${width}-${i}-${moment}.png`), Buffer.from(data, "base64"));
      }
    }
    if (errors.size) {
      hasProblem = true;
      console.log(`${page} ${width}px errors:`, [...errors].slice(0, 3));
    }
  }),
);
console.log(hasProblem ? "There are problems, see above." : "No overflow, no jumps, no errors.");
process.exit(hasProblem ? 1 : 0);
