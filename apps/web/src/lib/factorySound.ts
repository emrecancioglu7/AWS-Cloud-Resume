import type { Phase } from "../three/plant/story";

const VOLUME = 0.5;

/** The plant's sounds, made on the spot (no audio files): a low hum and a short sound for each turn
    of the repair story. Must be called from a click: browsers don't allow sound before one. */
export function createFactorySound() {
  const context = new AudioContext();
  context.resume().catch(() => {}); // iOS starts it paused even inside a click
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  const setLevel = (level: number) => master.gain.setTargetAtTime(level * VOLUME, context.currentTime, 0.15);

  // Machines in the distance: soft noise with the high tones taken out, and the tone of the mains
  const noise = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
  const samples = noise.getChannelData(0);
  let value = 0;
  for (let i = 0; i < samples.length; i++) {
    value = value * 0.985 + (Math.random() * 2 - 1) * 0.06;
    samples[i] = value * Math.min(i / 4000, (samples.length - i) / 4000, 1); // no click where it repeats
  }
  const hall = context.createBufferSource();
  hall.buffer = noise;
  hall.loop = true;
  const muffle = context.createBiquadFilter();
  muffle.type = "lowpass";
  muffle.frequency.value = 320;
  const hallGain = context.createGain();
  hallGain.gain.value = 0.35;
  hall.connect(muffle).connect(hallGain).connect(master);
  hall.start();
  const mains = context.createOscillator();
  mains.frequency.value = 100;
  const mainsGain = context.createGain();
  mainsGain.gain.value = 0.025;
  mains.connect(mainsGain).connect(master);
  mains.start();

  const note = (frequency: number, after: number, length: number, volume: number, type: OscillatorType = "sine") => {
    const at = context.currentTime + after;
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = type;
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    tone.connect(gain).connect(master);
    tone.start(at);
    tone.stop(at + length);
  };
  const sounds: Partial<Record<Phase["name"], () => void>> = {
    alarm: () => [0, 0.5, 1].forEach((after) => (note(740, after, 0.2, 0.09, "triangle"), note(587, after + 0.2, 0.24, 0.09, "triangle"))),
    waiting: () => (note(660, 0, 0.5, 0.12), note(880, 0.14, 0.6, 0.1)),
    approval: () => (note(523, 0, 0.35, 0.14), note(784, 0.12, 0.6, 0.14)),
    solved: () => [523, 659, 784, 1047].forEach((frequency, i) => note(frequency, i * 0.1, 0.9, 0.1)),
  };

  return {
    setLevel,
    play: (phase: Phase["name"]) => sounds[phase]?.(),
    close() {
      setLevel(0);
      setTimeout(() => void context.close(), 700);
    },
  };
}
