import type { Topic } from "./topic";

export type Mood = "idle" | "typing" | "thinking" | "happy" | "unsure";

/** What one orb shows; Orb.tsx changes it, the loop below eases towards it */
export type OrbState = { canvas: HTMLCanvasElement; mood: Mood; topic?: Topic };

/** The drawing is larger than the ball, so that its glow fits (`.orb canvas`) */
const ROOM = 1.25;
/** The largest orb: 128px with its glow on a sharp screen */
const MAX_PIXELS = 320;
const CALM_FRAME_MS = 30;

const FRAGMENT = `precision highp float;
uniform vec2 size, look; uniform float phase, energy, light, tinted; uniform vec3 tint;
float blob(vec2 p, vec2 c, float r){ return exp(-dot(p-c,p-c)/(r*r)); }
void main(){
  vec2 p=(gl_FragCoord.xy/size*2.-1.)*${ROOM};
  float a=atan(p.y,p.x), wob=.035*energy*(sin(a*3.+phase*1.7)+sin(a*5.-phase*1.3)*.6);
  float r=length(p)/(1.+wob), px=2.5/size.x;
  float inside=1.-smoothstep(1.-px,1.+px,r), z=sqrt(max(0.,1.-r*r));
  vec2 q=p*(.75+.35*(1.-z))-look*.22*z;
  for(int i=1;i<4;i++){ float f=float(i); q+=(.16+.12*energy)*vec2(sin(q.y*2.6*f+phase*.9+f),cos(q.x*2.3*f-phase*.7+f*2.))/f; }
  vec3 green=mix(vec3(.10,.90,.58),tint,tinted), blue=mix(vec3(.16,.50,1.),tint*.7,tinted);
  vec3 cyan=mix(vec3(.20,.92,.98),mix(tint,vec3(1.),.2),tinted), violet=mix(vec3(.58,.36,1.),tint*tint*.9,tinted);
  vec3 c=vec3(.015,.05,.09);
  c+=green*blob(q,vec2(cos(phase*.6),sin(phase*.8))*.5,.62);
  c+=blue*blob(q,vec2(cos(phase*.5+2.2),sin(phase*.7+2.))*.55,.6);
  c+=violet*.8*blob(q,vec2(cos(phase*.7+4.2),sin(phase*.55+4.))*.55,.5);
  c+=cyan*.9*blob(q,vec2(sin(phase*.9),cos(phase*.65))*.3,.34);
  float ribbon=exp(-pow((q.y+.28*sin(q.x*2.2+phase*1.4))*7.,2.));
  c+=vec3(.75,1.,.95)*ribbon*(.28+.4*energy)*z;
  c+=mix(cyan,vec3(1.),.35)*pow(1.-z,3.)*.75;
  c+=blob(p,vec2(-.36,.52)+look*.12,.2)*.5;
  c=1.-exp(-c*1.35);
  float glow=(1.-inside)*exp(-(r-1.)*9.)*(.35+.35*energy)*(1.-light*.35);
  float alpha=inside+glow*smoothstep(${ROOM},1.05,length(p));
  gl_FragColor=vec4(c*inside+mix(green,blue,.5+.5*sin(a+phase))*(alpha-inside),alpha);
}`;

/** Speed of the light and how much the ball ripples */
const MOODS: Record<Mood, [speed: number, energy: number]> = { idle: [0.7, 0.15], typing: [1.2, 0.45], thinking: [3.6, 1], happy: [1.5, 0.6], unsure: [0.35, 0.05] };
const TINTS: Record<Topic | "unsure", number[]> = { safety: [1, 0.68, 0.05], energy: [1, 0.82, 0.15], network: [0.1, 0.55, 1], reading: [0.7, 0.45, 1], unsure: [0.55, 0.6, 0.66] };

type Motion = { isHidden: boolean; phase: number; speed: number; energy: number; tinted: number; tint: number[]; x: number; y: number };
type Painter = (canvas: HTMLCanvasElement, motion: Motion) => void;

/** One WebGL picture for all orbs, copied to each of them. Undefined without WebGL: the still ball of the CSS stays. */
function createPainter(onLost: () => void): Painter | undefined {
  if (typeof WebGLRenderingContext === "undefined") return undefined;
  const source = document.createElement("canvas");
  source.width = source.height = MAX_PIXELS;
  const gl = source.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return undefined;
  source.addEventListener("webglcontextlost", onLost);
  const program = gl.createProgram();
  for (const [type, text] of [
    [gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [size, look, phase, energy, light, tinted, tint] = ["size", "look", "phase", "energy", "light", "tinted", "tint"].map(at);

  return (canvas, motion) => {
    const pixels = Math.min(Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 2)), MAX_PIXELS);
    if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
    gl.viewport(0, 0, pixels, pixels);
    gl.uniform2f(size, pixels, pixels);
    gl.uniform2f(look, motion.x, -motion.y);
    gl.uniform1f(phase, motion.phase);
    gl.uniform1f(energy, motion.energy);
    gl.uniform1f(light, document.documentElement.classList.contains("light") ? 1 : 0);
    gl.uniform1f(tinted, motion.tinted);
    gl.uniform3f(tint, motion.tint[0], motion.tint[1], motion.tint[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const context = canvas.getContext("2d")!;
    context.clearRect(0, 0, pixels, pixels);
    context.drawImage(source, 0, MAX_PIXELS - pixels, pixels, pixels, 0, 0, pixels, pixels);
    canvas.dataset.lit = "";
  };
}

const orbs = new Map<OrbState, Motion>();
/** An orb that appears goes on from here, so that one can take the place of another without a jump of the light */
let latest: Motion = { isHidden: true, phase: 2, speed: 0.7, energy: 0.15, tinted: 0, tint: TINTS.unsure, x: 0, y: 0 };
let painter: Painter | undefined;
let hasStarted = false;
let isAwake = false;
let frame = 0;
let last = 0;
let pointer: { x: number; y: number } | undefined;
let heldUntil = 0;

const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function step(now: number) {
  frame = 0;
  if (!painter || !orbs.size) return;
  const still = isStill();
  const isCalm = [...orbs.keys()].every(({ mood }) => mood !== "thinking");
  if (still || !isCalm || now - last >= CALM_FRAME_MS) {
    const seconds = Math.min((now - last) / 1000, 0.05);
    last = now;
    const ease = still ? 1 : 1 - Math.exp(-seconds * 5);
    let shown: Motion | undefined;
    for (const [{ canvas, mood, topic }, motion] of orbs) {
      // The window is closed
      if (!canvas.clientWidth) {
        motion.isHidden = true;
        continue;
      }
      if (motion.isHidden) Object.assign(motion, latest, { isHidden: false });
      const goal = mood === "unsure" ? TINTS.unsure : topic && TINTS[topic];
      motion.speed += (MOODS[mood][0] - motion.speed) * ease;
      motion.energy += (MOODS[mood][1] - motion.energy) * ease;
      if (goal) motion.tint = motion.tinted < 0.02 ? goal : motion.tint.map((v, i) => v + (goal[i] - v) * ease);
      motion.tinted += ((goal ? 0.85 : 0) - motion.tinted) * ease;
      if (!still) {
        motion.phase += seconds * motion.speed;
        if (pointer) {
          const box = canvas.getBoundingClientRect();
          const dx = pointer.x - (box.left + box.width / 2);
          const dy = pointer.y - (box.top + box.height / 2);
          const far = Math.hypot(dx, dy) || 1;
          const reach = Math.min(far / 160, 1) / far;
          motion.x += (dx * reach - motion.x) * ease;
          motion.y += (dy * reach - motion.y) * ease;
        }
      }
      painter(canvas, motion);
      shown = motion;
    }
    if (shown) latest = { ...shown };
  }
  // With reduced motion one finished picture is enough, until something changes (refreshOrbs)
  if (!still) frame = requestAnimationFrame(step);
}

export function refreshOrbs() {
  if (isAwake && painter) frame ||= requestAnimationFrame(step);
}

/** The light in every orb leans towards a place in the window for a moment (Spotlight.tsx) */
export function lookAt(x: number, y: number) {
  pointer = { x, y };
  heldUntil = performance.now() + 400;
}

function wake() {
  if (isAwake) return;
  isAwake = true;
  painter = createPainter(() => {
    painter = undefined;
    for (const { canvas } of orbs.keys()) delete canvas.dataset.lit;
  });
  if (!painter) return;
  window.addEventListener("pointermove", (e) => {
    if (performance.now() > heldUntil) pointer = { x: e.clientX, y: e.clientY };
  }, { passive: true });
  // The colours of the glow follow the theme
  new MutationObserver(refreshOrbs).observe(document.documentElement, { attributeFilter: ["class"] });
  window.addEventListener("resize", refreshOrbs);
  refreshOrbs();
}

/** Starts when the browser is idle; on phones with the first touch, scroll or key, so that the page loads fast */
function start() {
  if (hasStarted) return;
  hasStarted = true;
  if (window.matchMedia("(max-width: 767px)").matches) {
    for (const type of ["pointerdown", "scroll", "keydown", "click"]) window.addEventListener(type, wake, { once: true, passive: true, capture: true });
  } else if ("requestIdleCallback" in window) requestIdleCallback(wake, { timeout: 2000 });
  else setTimeout(wake, 300);
}

export function addOrb(orb: OrbState) {
  orbs.set(orb, { ...latest, isHidden: true });
  start();
  refreshOrbs();
  return () => void orbs.delete(orb);
}
