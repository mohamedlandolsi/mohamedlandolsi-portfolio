import type { Sieve } from "@/lib/content";

// Geometry of the flow, in SVG user units. Every band is as wide as the number of companies in
// it, so the picture is the data. Everything is derived from the counts in content/projects.json:
// a new run only needs new numbers.

export type Variant = "wide" | "narrow";

/** One output of the run: the companies that passed (index -1) or one rule's rejections. */
export interface Band {
  /** Index into sieve.rejected, or -1 for the companies that passed. */
  index: number;
  count: number;
  /** Drawn thickness (true scale, at least MIN_BAND so a band of 2 stays visible). */
  h: number;
  /** Top of the band where it leaves the source. */
  y0: number;
  /** Top of the band where it reaches its node. */
  t0: number;
}

export interface FlowLayout {
  variant: Variant;
  width: number;
  height: number;
  source: { x: number; y: number; w: number; h: number; passH: number };
  gate: { x: number; y1: number; y2: number };
  node: { x: number; w: number };
  /** The passed band first, then the rejected bands in content order. */
  bands: Band[];
  /** Left edge of the labels beside the nodes. */
  labelX: number;
  /** Wide only: the line after scoring, its stops and the review mark at its end. */
  track: { y: number; x0: number; x1: number; stops: number[] } | null;
}

const MIN_BAND = 1.5;

interface Spec {
  width: number;
  top: number;
  sourceH: number;
  sourceW: number;
  gateX: number;
  nodeX: number;
  nodeW: number;
  labelGap: number;
  /** Vertical room the passed row needs below its node top. */
  passSlot: number;
  /** Least vertical room of a rejected row: its label must fit. */
  rowMin: number;
  rowGap: number;
  trackEnd: number | null;
}

const SPECS: Record<Variant, Spec> = {
  // Shown from 1024px, where the shell's column is 864px: one unit is about one pixel.
  wide: {
    width: 864,
    top: 116,
    sourceH: 300,
    sourceW: 56,
    gateX: 150,
    nodeX: 340,
    nodeW: 6,
    labelGap: 14,
    passSlot: 26,
    rowMin: 52,
    rowGap: 8,
    trackEnd: 834,
  },
  // Phones and tablets: drawn at 340 units, shown from about 300 to 440px wide.
  narrow: {
    width: 340,
    top: 120,
    sourceH: 260,
    sourceW: 34,
    gateX: 74,
    nodeX: 128,
    nodeW: 5,
    labelGap: 12,
    passSlot: 68,
    rowMin: 54,
    rowGap: 8,
    trackEnd: null,
  },
};

const round = (value: number) => Math.round(value * 10) / 10;

export function flowLayout(sieve: Sieve, variant: Variant): FlowLayout {
  const spec = SPECS[variant];
  const scale = spec.sourceH / sieve.input.value;
  const outputs = [
    { index: -1, count: sieve.passed.value },
    ...sieve.rejected.map((bin, index) => ({ index, count: bin.count })),
  ];

  // The passed band leaves the source level and ends level. Each rejected band gets a slot at least
  // rowMin tall, and a thin band sits in the middle of its slot, so the labels step evenly.
  let atSource = spec.top;
  let atNode = spec.top;
  const bands = outputs.map(({ index, count }) => {
    const h = Math.max(count * scale, MIN_BAND);
    const slot = index === -1 ? Math.max(h, 20) + spec.passSlot : Math.max(h, spec.rowMin);
    const t0 = index === -1 ? atNode : atNode + (slot - h) / 2;
    const band = { index, count, h: round(h), y0: round(atSource), t0: round(t0) };
    atSource += count * scale;
    atNode += slot + spec.rowGap;
    return band;
  });
  const last = bands[bands.length - 1];

  const pass = bands[0];
  const nodeRight = spec.nodeX + spec.nodeW;
  const track =
    spec.trackEnd === null
      ? null
      : (() => {
          const stopCount = sieve.next.length - 1;
          const x0 = nodeRight;
          const x1 = spec.trackEnd;
          return {
            y: round(pass.t0 + pass.h / 2),
            x0,
            x1,
            stops: Array.from({ length: stopCount }, (_, i) => round(x0 + ((x1 - x0) * (i + 1)) / (stopCount + 1))),
          };
        })();

  return {
    variant,
    width: spec.width,
    // Ends where the last label ends: no empty row under the band of 2.
    height: Math.ceil(Math.max(spec.top + spec.sourceH, last.t0 + last.h / 2 + spec.rowMin / 2) + 4),
    source: { x: 0, y: spec.top, w: spec.sourceW, h: spec.sourceH, passH: round(pass.count * scale) },
    gate: { x: spec.gateX, y1: spec.top - 10, y2: spec.top + spec.sourceH + 10 },
    node: { x: spec.nodeX, w: spec.nodeW },
    bands,
    labelX: nodeRight + spec.labelGap,
    track,
  };
}

/** The ribbon of one band: from its slice of the source to its node, two cubic curves. */
export function bandPath(layout: FlowLayout, band: Band): string {
  const x0 = layout.source.x + layout.source.w;
  const x1 = layout.node.x;
  const c = (x1 - x0) * 0.55;
  const a0 = band.y0;
  const a1 = round(band.y0 + band.h);
  const t0 = band.t0;
  const t1 = round(band.t0 + band.h);
  return `M${x0},${a0} C${round(x0 + c)},${a0} ${round(x1 - c)},${t0} ${x1},${t0} L${x1},${t1} C${round(x1 - c)},${t1} ${round(x0 + c)},${a1} ${x0},${a1} Z`;
}

/** A point inside a band at progress t (0 at the source, 1 at the node), u from -0.5 to 0.5 across it. */
export function bandPoint(layout: FlowLayout, band: Band, t: number, u: number): [number, number] {
  const x0 = layout.source.x + layout.source.w;
  const x1 = layout.node.x;
  const c = (x1 - x0) * 0.55;
  const ya = band.y0 + band.h * (0.5 + u);
  const yb = band.t0 + band.h * (0.5 + u);
  const m = 1 - t;
  const x = m ** 3 * x0 + 3 * m * m * t * (x0 + c) + 3 * m * t * t * (x1 - c) + t ** 3 * x1;
  const y = (m ** 3 + 3 * m * m * t) * ya + (3 * m * t * t + t ** 3) * yb;
  return [x, y];
}

/** mulberry32: a small seeded generator, so every play draws the same run. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
