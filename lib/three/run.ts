import type { Run } from "./types";

export const ease = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  clamp: (t: number) => Math.min(1, Math.max(0, t)),
};

/** Seeded random numbers (mulberry32), so every visitor and every still shows the same arrangement. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The numbers from 0 up to `count`, in a random order. */
export function shuffled(count: number, random: () => number): number[] {
  const order = Array.from({ length: count }, (_, index) => index);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/**
 * The clock a model shares with every other one. `write` draws the model at a time in seconds;
 * any time past `length` is the end state. A run starts at `from`, which may be a little before
 * zero to leave a beat between the picture and the first movement.
 */
export function createRun(length: number, write: (time: number) => void, from = 0): Run {
  const END = length + 1;
  let time = END;
  let running = false;
  return {
    length,
    get done() {
      return time === END;
    },
    play() {
      time = from;
      running = true;
    },
    finish() {
      time = END;
      running = false;
      write(time);
    },
    hold(at) {
      time = at;
      running = false;
      write(time);
    },
    redraw() {
      write(time);
    },
    update(seconds) {
      if (!running) return false;
      time += seconds;
      if (time >= length) {
        time = END;
        running = false;
      }
      write(time);
      return true;
    },
  };
}
