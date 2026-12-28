import type { DirectionalLightShadow, Scene } from "three";

/** A place in a scene: x to the right, y up, z towards the reader. */
export type Point = readonly [x: number, y: number, z: number];

/** Space around a model, in pixels, for example for labels that stand above it. */
export interface Pad {
  l: number;
  r: number;
  t: number;
  b: number;
}

/** Scene colors, one set per site palette. The jobs are those of the page: green passed a check, amber is the human step. */
export interface Palette {
  dark: boolean;
  plate: string;
  edge: string;
  line: string;
  item: string;
  itemDim: string;
  itemHi: string;
  itemAlt: string;
  /** The color of the text, for what turned out wrong. */
  ink: string;
  pass: string;
  passEmit: number;
  human: string;
  humanEmit: number;
  sky: string;
  ground: string;
  hemi: number;
  key: string;
  keyI: number;
  rim: string;
  rimI: number;
  env: number;
  shadow: number;
  glow: number;
  additive: boolean;
}

export type Theme = "dark" | "light";

/** The clock of a model. At rest the model shows its end state. */
export interface Run {
  /** Seconds a run takes at normal speed. */
  readonly length: number;
  /** Whether the model shows its end state. */
  readonly done: boolean;
  play(): void;
  /** Goes to the end state. */
  finish(): void;
  /** Shows one moment and waits there. */
  hold(time: number): void;
  /** Draws the current moment again, for example in other colors. */
  redraw(): void;
  /** Moves the clock on. Returns false when nothing changed. */
  update(seconds: number): boolean;
}

export interface Model {
  scene: Scene;
  /** Points that must stay inside the picture. The camera is fitted to them. */
  outline: readonly Point[];
  /** Where labels attach, by the `at` of the label. */
  anchors: Readonly<Record<string, Point>>;
  /** Resting angle in degrees: azimuth, elevation, field of view. */
  camera: { az: number; el: number; fov: number };
  /** Free space around the model in a still picture of this width. */
  pad(width: number): Pad;
  /** The shadow of the key light. The stage gives every model the same shadow map. */
  shadow: DirectionalLightShadow;
  run: Run;
  setPalette(palette: Palette): void;
  /** Brings one part forward, or none. */
  highlight?(part: string | null): void;
  /** The parts a reader can choose with the pointer: the corners of their upper side, in order around it. */
  parts?: readonly { name: string; corners: readonly Point[] }[];
}

/* What each model is built from. The figures in components/Model/figures.ts fill these in from content/. */

/** Rules in the order they are applied, and how many cubes each one keeps. */
export interface SieveData {
  levels: { key: string; count: number }[];
  passed: number;
}

export interface RadarData {
  sources: number;
  postings: number;
  toModel: number;
  matches: number;
}

/** Cards per stack: the ones that left the run early, the routed ones, and the one that goes to a person. */
export interface CardsData {
  dropped: number[];
  routed: number[];
  person: number;
}

/** One card per prediction, in the stack of its grade. `changed` of them got this grade from me, after the second round. */
export interface GradesData {
  stacks: { grade: "right" | "half" | "wrong" | "none"; count: number; changed: number }[];
}

/** Tallest tier first. */
export interface PinsData {
  tiers: { key: string; count: number }[];
}

/** What a node does: keeps data, runs code or a request, splits or joins the path, starts a run. */
export type NodeShape = "store" | "code" | "branch" | "trigger";

export interface CityData {
  /** Canvas position in pixels, as in the exported workflow. */
  nodes: { x: number; y: number; stage: number; shape: NodeShape }[];
  /** Pairs of node indexes. */
  links: (readonly [from: number, to: number])[];
  /** The node where the main path ends. */
  end: number;
  /** Whether my review follows the end of the main path, as an amber ring. */
  review: boolean;
}

/** One model with its data. The page sends this to the browser. */
export type ModelSpec =
  | { kind: "sieve"; data: SieveData }
  | { kind: "radar"; data: RadarData }
  | { kind: "stack"; data: null }
  | { kind: "cards"; data: CardsData }
  | { kind: "grades"; data: GradesData }
  | { kind: "pins"; data: PinsData }
  | { kind: "city"; data: CityData };
