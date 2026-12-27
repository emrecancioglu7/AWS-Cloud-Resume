// Someone walking up and down a fixed way. They only ever move at walking speed, so a story can start
// or stop at any moment without anybody jumping from place to place.
type Place = readonly [x: number, z: number];
export type Way = { places: Place[]; /** Where they look while standing at a place; otherwise straight on */ faces: Partial<Record<number, number>>; speed: number };

export const rounds: Record<"technician" | "worker", Way> = {
  // Two ends of the round, and the compressor
  technician: { places: [[8.5, -1.8], [12.6, -1.8], [13.9, -5.5]], faces: { 2: 0.95 }, speed: 1 },
  // In the welding robot's own coordinates: beside the robot, the corner of its zone, inside it
  worker: { places: [[-0.2, 2.6], [1.9, 2.5], [0.4, 1.5]], faces: { 0: 2.6, 2: -2.2 }, speed: 1.1 },
};
/** The robot's zone on the floor, in its own coordinates */
export const ZONE = { left: -2.6, right: 2.4, back: -1.6, front: 1.8 };
export const isInZone = ({ z }: { z: number }) => z < ZONE.front;

const TURN_SPEED = 3.6; // radians per second

export function createWalk({ places, faces, speed }: Way) {
  const marks = places.map((_, i) => places.slice(1, i + 1).reduce((sum, [x, z], k) => sum + Math.hypot(x - places[k][0], z - places[k][1]), 0));
  let walked = 0;
  const at = { x: places[0][0], z: places[0][1], turn: faces[0] ?? 0, /** 0 to 1: how much they are walking */ stride: 0 };
  return {
    at,
    step(goal: number, seconds: number) {
      const left = marks[goal] - walked;
      const direction = Math.sign(left);
      const next = marks.findIndex((mark) => (direction > 0 ? mark > walked : mark >= walked));
      const i = Math.min(Math.max(next, 1), places.length - 1);
      const [[ax, az], [bx, bz]] = [places[i - 1], places[i]];
      const wanted = left ? Math.atan2((bx - ax) * direction, (bz - az) * direction) : (faces[goal] ?? at.turn);
      const off = Math.atan2(Math.sin(wanted - at.turn), Math.cos(wanted - at.turn));
      at.turn += Math.sign(off) * Math.min(Math.abs(off), TURN_SPEED * seconds);
      const isWalking = left !== 0 && Math.abs(off) < 0.5; // first turn, then go
      if (isWalking) {
        // Never past a corner within one step: there they turn first
        const stop = direction > 0 ? marks[i] : marks[i - 1];
        walked += direction * Math.min(Math.abs(stop - walked), speed * seconds);
      }
      at.stride += ((isWalking ? 1 : 0) - at.stride) * Math.min(seconds * 8, 1);
      const share = (walked - marks[i - 1]) / (marks[i] - marks[i - 1]);
      at.x = ax + (bx - ax) * share;
      at.z = az + (bz - az) * share;
    },
  };
}
