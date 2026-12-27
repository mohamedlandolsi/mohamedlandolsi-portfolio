/** A point of a picture, in percent from its left and from its top. */
export type Point = [left: number, top: number];

export interface FilmPicture {
  src: string;
  /** Where the labels stand: on the still, which is the first picture of the clip, and on the last one. */
  spots: Record<string, [start: Point, end: Point]>;
  /** The address of the clip that starts and ends with this picture. */
  clip?: string;
  /** The address of the reel that starts with this picture: many pictures in one file, for a scene that follows the scroll position. */
  reel?: string;
}

export interface FilmLayout {
  /** In pixels. */
  size: [width: number, height: number];
  dark: FilmPicture;
  light: FilmPicture;
}

/** The addresses of a clip or a reel, for both layouts and both palettes. */
export type Moves = Record<"wide" | "narrow", Record<"dark" | "light", string>>;

/** The pictures of one film, written by scripts/film/film.mjs. `narrow` is for phones, where they need one of their own. */
export interface FilmPictures {
  wide: FilmLayout;
  narrow?: FilmLayout;
}
