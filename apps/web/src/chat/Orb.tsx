import { useEffect, useRef } from "react";
import { addOrb, refreshOrbs, type Mood, type OrbState } from "./orbLight";
import type { Topic } from "./topic";

/** The assistant itself: a ball of moving light. It ripples while it thinks, takes the colour of the subject and turns
    grey without an answer. Drawn by orbLight.ts; until then, and without WebGL, `.orb` in index.css is a still ball. */
export function Orb({ mood = "idle", topic, className = "" }: { mood?: Mood; topic?: Topic; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbRef = useRef<OrbState>(undefined);

  useEffect(() => {
    const orb: OrbState = { canvas: canvasRef.current!, mood: "idle" };
    orbRef.current = orb;
    return addOrb(orb);
  }, []);

  useEffect(() => {
    Object.assign(orbRef.current!, { mood, topic });
    refreshOrbs();
  }, [mood, topic]);

  return (
    <span aria-hidden="true" data-mood={mood} data-topic={topic} className={`orb ${className}`}>
      <canvas ref={canvasRef} />
    </span>
  );
}
