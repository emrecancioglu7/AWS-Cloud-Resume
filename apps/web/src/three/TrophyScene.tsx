import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function createTrophy(container: HTMLElement) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 1.1, 9.6);
  camera.lookAt(0, 0.1, 0);
  const light = new PointLight(0x34d399, 40);
  light.position.set(-3, 2, 3);
  scene.add(light);

  const gold = new MeshStandardMaterial({ color: 0xffc23d, metalness: 1, roughness: 0.18 });
  const stone = new MeshStandardMaterial({ color: 0x20242b, metalness: 0.4, roughness: 0.35 });
  const trophy = new Group();
  const profile = [
    [0, -1.05], [0.62, -1.05], [0.6, -0.92], [0.2, -0.75], [0.15, -0.35], [0.26, -0.22], [0.16, -0.1],
    [0.5, 0.12], [0.88, 0.55], [1.02, 1.1], [1.08, 1.75], [1.15, 1.8], [1.06, 1.83], [0.96, 1.1], [0.8, 0.6], [0.4, 0.25], [0, 0.18],
  ].map(([x, y]) => new Vector2(x, y));
  trophy.add(new Mesh(new LatheGeometry(profile, 64), gold));
  for (const side of [-1, 1]) {
    const handle = new Mesh(new TorusGeometry(0.46, 0.075, 14, 40, Math.PI * 1.25), gold);
    handle.position.set(side * 1.08, 1.15, 0);
    handle.rotation.z = side > 0 ? -Math.PI * 0.62 : Math.PI * 0.37;
    trophy.add(handle);
  }
  for (const [radius, height, y] of [[0.85, 0.35, -1.23], [1.05, 0.25, -1.53]]) {
    const plinth = new Mesh(new CylinderGeometry(radius, radius, height, 48), stone);
    plinth.position.y = y;
    trophy.add(plinth);
  }
  scene.add(trophy);

  let frame = 0;
  let last = 0;
  let spin = 9; // arrives spinning fast, then settles
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    spin += (0.8 - spin) * dt * 1.6;
    trophy.rotation.y += spin * dt;
    trophy.position.y = Math.sin(now / 900) * 0.07;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  };
  const resize = () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    renderer.render(scene, camera);
  };
  resize();
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(container);
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (!entry.isIntersecting) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });
  visibility.observe(container);
  const spinUp = () => {
    spin = 12;
  };
  container.addEventListener("pointerenter", spinUp);

  return () => {
    cancelAnimationFrame(frame);
    sizeObserver.disconnect();
    visibility.disconnect();
    container.removeEventListener("pointerenter", spinUp);
    trophy.traverse((object) => {
      if (object instanceof Mesh) object.geometry.dispose();
    });
    gold.dispose();
    stone.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}

export default function TrophyScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    try {
      return createTrophy(ref.current);
    } catch {
      return; // no WebGL: the award list below says it all
    }
  }, []);

  return <div ref={ref} className="h-full w-full" />;
}
