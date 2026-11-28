import type { Sieve } from "@/lib/content";
import { bandPoint, flowLayout, seeded } from "./geometry";
import { TIMING, WIDE_QUERY } from "./timing";

// Draws the run on a temporary canvas over the drawing, then removes it. CSS transforms on 377
// SVG circles repaint the whole SVG every frame (ADR P-06); a canvas costs well under a frame.
// The SVG and HTML underneath hold the final state.
//
// Each company leaves the source in full ink and follows its band. Rejected ones turn to the
// light ink and stop at their rule's node, where the count grows only as they land. The ones
// that passed turn cyan; on the wide composition a few of them run on along the track.

const ease = (t: number) => 1 - (1 - t) ** 3;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Starts the animation; returns a function that stops it and restores the final state. */
export function play(figure: HTMLElement, sieve: Sieve, onDone: () => void): () => void {
  const wide = window.matchMedia(WIDE_QUERY).matches;
  const layout = flowLayout(sieve, wide ? "wide" : "narrow");
  const host = figure.querySelector<HTMLElement>(`[data-composition="${layout.variant}"]`);
  const svg = host?.querySelector("svg");
  const context = document.createElement("canvas").getContext("2d");
  if (!host || !svg || !context) return () => {};

  const counts = [...host.querySelectorAll<HTMLElement>("[data-count]")];
  const random = seeded(377);
  const dots = layout.bands.flatMap((band) =>
    Array.from({ length: band.count }, (_, i) => {
      const passed = band.index === -1;
      return {
        band,
        passed,
        // Across the band, leaving the edges clear.
        u: (random() - 0.5) * 0.8,
        // The ones that passed leave in the first part of the run, so they reach the track in time.
        delay: TIMING.moveStart + random() * TIMING.launchSpread * (passed ? 0.6 : 1),
        duration: TIMING.travel + random() * TIMING.travelJitter,
        runs: wide && passed && i % 3 === 0,
      };
    }),
  );

  const { canvas } = context;
  const rect = svg.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.className = "sieve-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = Math.round(rect.width * ratio);
  canvas.height = Math.round(rect.height * ratio);
  svg.after(canvas);
  const scale = (rect.width / layout.width) * ratio;
  context.setTransform(scale, 0, 0, scale, 0, 0);

  const style = getComputedStyle(figure);
  const ink = style.getPropertyValue("--color-ink").trim();
  const light = style.getPropertyValue("--color-ink-55").trim();
  const cyan = style.getPropertyValue("--color-cyan").trim();
  const radius = wide ? 1.7 : 1.5;
  const totals = layout.bands.map((band) => band.count);
  const shown = totals.map(() => -1);

  let start = 0;
  let frame = 0;

  const draw = (now: number) => {
    start ||= now;
    const elapsed = now - start;
    const landed = totals.map(() => 0);
    context.clearRect(0, 0, layout.width, layout.height);

    for (const dot of dots) {
      const t = (elapsed - dot.delay) / dot.duration;
      if (t <= 0) continue;
      let x: number;
      let y: number;
      if (t < 1) {
        [x, y] = bandPoint(layout, dot.band, ease(t), dot.u);
        context.fillStyle = t < 0.3 ? ink : dot.passed ? cyan : light;
      } else {
        landed[layout.bands.indexOf(dot.band)]++;
        if (!dot.runs || !layout.track) continue;
        const run = clamp((elapsed - Math.max(dot.delay + dot.duration, TIMING.trackStart)) / TIMING.trackRun);
        if (run >= 1) continue;
        x = layout.track.x0 + (layout.track.x1 - layout.track.x0) * ease(run);
        y = layout.track.y;
        context.fillStyle = cyan;
      }
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }

    // Each rule's count is the number of its companies that have landed: the counter is the data.
    landed.forEach((value, i) => {
      const band = layout.bands[i];
      if (band.index === -1 || value === shown[i]) return;
      shown[i] = value;
      for (const count of counts) if (count.dataset.index === String(band.index)) count.textContent = String(value);
    });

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
