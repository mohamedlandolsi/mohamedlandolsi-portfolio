import type { Sieve } from "@/lib/content";

// The one play: the squares start as one mixed field (every slot filled, all in the same ink, as
// the armed state shows them) and each company moves to its own row, taking the colour of its
// outcome as it goes. Drawn on a temporary canvas over the board (ADR P-06: moving 377 DOM nodes
// costs a repaint per frame; a canvas costs well under a frame), then removed: the server-rendered
// board underneath holds the final state. Each row's count shows how many of its companies have
// landed, so the counter is the data.

const TIMING = { start: 150, spread: 1300, travel: 650, jitter: 350, end: 2500 } as const;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** mulberry32: a small seeded generator, so every play sorts the same way. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Starts the animation; returns a function that stops it and restores the final state. */
export function play(figure: HTMLElement, _sieve: Sieve, onDone: () => void): () => void {
  const board = figure.querySelector<HTMLElement>(".run-board");
  const context = document.createElement("canvas").getContext("2d");
  if (!board || !context) return () => {};

  const squares = [...board.querySelectorAll<HTMLElement>(".run-dot")];
  const counts = [...board.querySelectorAll<HTMLElement>("[data-count]")];
  const origin = board.getBoundingClientRect();
  const slots = squares.map((square) => {
    const rect = square.getBoundingClientRect();
    return { x: rect.left - origin.left, y: rect.top - origin.top, size: rect.width, group: Number(square.dataset.g), colour: getComputedStyle(square).backgroundColor };
  });

  // Every company starts in another company's slot: a full field, unsorted.
  const random = seeded(377);
  const order = slots.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const movers = slots.map((slot, index) => ({
    from: slots[order[index]],
    to: slot,
    delay: TIMING.start + random() * TIMING.spread,
    duration: TIMING.travel + random() * TIMING.jitter,
  }));

  const { canvas } = context;
  const ratio = window.devicePixelRatio || 1;
  canvas.className = "run-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = Math.round(origin.width * ratio);
  canvas.height = Math.round(origin.height * ratio);
  board.append(canvas);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const style = getComputedStyle(figure);
  const ink = style.getPropertyValue("--color-dim").trim();
  const groups = [...new Set(slots.map((slot) => slot.group))];
  const shown = new Map<number, number>();

  let start = 0;
  let frame = 0;

  const draw = (now: number) => {
    start ||= now;
    const elapsed = now - start;
    const landed = new Map(groups.map((group) => [group, 0]));
    context.clearRect(0, 0, origin.width, origin.height);

    for (const mover of movers) {
      const t = clamp((elapsed - mover.delay) / mover.duration);
      if (t >= 1) landed.set(mover.to.group, (landed.get(mover.to.group) ?? 0) + 1);
      const e = ease(t);
      const x = mover.from.x + (mover.to.x - mover.from.x) * e;
      const y = mover.from.y + (mover.to.y - mover.from.y) * e;
      context.fillStyle = t < 0.55 ? ink : mover.to.colour;
      context.beginPath();
      context.roundRect(x, y, mover.to.size, mover.to.size, 2);
      context.fill();
    }

    for (const [group, value] of landed) {
      if (shown.get(group) === value) continue;
      shown.set(group, value);
      for (const count of counts) if (count.dataset.group === String(group)) count.textContent = String(value);
    }

    if (elapsed < TIMING.end) frame = requestAnimationFrame(draw);
    else {
      stop();
      onDone();
    }
  };

  function stop() {
    cancelAnimationFrame(frame);
    canvas.remove();
    for (const count of counts) count.textContent = count.dataset.count ?? "";
  }

  frame = requestAnimationFrame(draw);
  return stop;
}
