import { Group, type Material, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry } from "three";
import { cssColor } from "../support";
import { put, smooth } from "./parts";

/* What happens when the camera arrives at the data centre: waves of light run over the floor and
   more screens open above the ones on the wall. */
export function createFinale(screens: Material[]) {
  const group = new Group();
  const waves = [0, 1, 2].map(() => {
    const material = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false });
    return put(group, new Mesh(new RingGeometry(0.965, 1, 96), material), [0, 0.09, 0], [-Math.PI / 2, 0, 0]);
  });
  // Above each wall screen two more, showing the halves of the other one
  const panels = screens.flatMap((_, i) => {
    const side = i ? 1 : -1;
    const wall = put(group, new Group(), [side * 16, 0, -0.9], [0, -side * 0.22, 0]);
    return [0, 1].map((half) => {
      const shape = new PlaneGeometry(4.3, 4.1);
      const uv = shape.getAttribute("uv");
      for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + half) / 2);
      const panel = put(wall, new Mesh(shape, screens[screens.length - 1 - i]), [half * 4.6 - 2.3 + side * 0.9, 8.55, 0]);
      return { panel, delay: 0.1 + (side < 0 ? 1 - half : half) * 0.2 };
    });
  });
  return {
    group,
    /** `open` from 0 to 1 follows the scrolling, so it also closes again on the way back. */
    update(time: number, open: number) {
      group.visible = open > 0;
      if (!open) return;
      waves.forEach(({ scale, material }, i) => {
        const age = (time * 0.32 + i / 3) % 1;
        scale.setScalar(5 + age * 24);
        material.opacity = open * (1 - age) ** 1.5 * 0.7;
      });
      for (const { panel, delay } of panels) {
        const share = smooth((open - delay) / 0.6);
        panel.visible = share > 0;
        panel.scale.set(smooth(share * 1.6), 0.02 + 0.98 * smooth(share * 1.8 - 0.8), 1); // a line that unfolds
      }
    },
    applyTheme() {
      for (const { material } of waves) material.color.set(cssColor("--color-accent"));
    },
  };
}
