// Sizes shared by the models and the page. No three.js in here: the page may import this file.

/** On a phone a model has less room, so it is laid out twice. */
export type Layout = "wide" | "narrow";

/** The size of a model in its still picture, in pixels. At any other size it is the same picture, scaled. */
export type Sizes = Record<Layout, readonly [width: number, height: number]>;

/** Under this width a model uses its narrow layout. components/Model/model.css has the same limit. */
export const NARROW = 480;

/** Text printed on a plate is left out where it would come out flatter than this type size, in pixels. */
export const SMALLEST_PRINT = 9;
