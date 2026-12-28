import type { Tone } from "@/components/charts/Units";
import type { Layout, Sizes } from "@/lib/three/layout";
import type { ModelSpec } from "@/lib/three/types";

/** HTML text at a point of a model. */
export interface FigureLabel {
  /** The point, by its name in the model (`anchors` in lib/three/models/). */
  at: string;
  /** In the column beside the model, over the point, or printed on the plate there. */
  place: "column" | "above" | "plate";
  /** A number or a name, set larger than the text after it. */
  value?: string;
  text?: string;
  /** Passed a check, or the human step. */
  tone?: "pass" | "human";
  /** The square of the charts in front of the text, where the label is the key to a color. */
  mark?: Tone;
  /** For the first and the last number of a column. */
  big?: boolean;
  /** Stands further from the label above it, because it counts something else. */
  apart?: boolean;
  /** Height of printed text, in scene units. */
  size?: number;
}

export interface Figure {
  spec: ModelSpec;
  /** Says what the picture shows, for readers who do not see it. */
  alt: string;
  /** The line under the model. It says what one object is. */
  note: string;
  /** A shorter line, for the home page. */
  short?: string;
  labels: FigureLabel[];
  /** What the printed names name. Where the picture is too small to print them, they stand under the note after this word. */
  names?: string;
  /**
   * Size of the still pictures in pixels, which is also the shape of the model on the page. The labels of a
   * column keep their type size, so a figure with one is drawn at the smallest size it is shown at. On a
   * larger one the labels move apart.
   */
  sizes: Sizes;
  /** A narrower label column, for short labels. */
  slim?: boolean;
}

/** Where a label stands on a still picture, in percent of its width and height. */
export interface Placement {
  x?: number;
  y: number;
  /** For printed text: the matrix that lays it on the plate, and the smallest width (in pixels) it can be read at. */
  matrix?: string;
  from?: number;
}

export interface StillPicture {
  dark: string;
  light: string;
  labels: Record<string, Placement>;
  /** The lines from the labels of the column to their points, as one SVG path. */
  leads: string;
}

/** Both layouts of a model at rest, written by scripts/render-stills.mjs. */
export interface Still extends Record<Layout, StillPicture> {
  /** The `figureKey` of the data that was drawn. */
  key: string;
}
