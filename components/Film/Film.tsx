import type { CSSProperties } from "react";
import { preload } from "react-dom";
import { FilmClip } from "./FilmClip";
import { NARROW, WIDE } from "./layout";
import { films } from "./pictures";
import type { FilmLayout, FilmPictures, Moves } from "./types";
import "./film.css";

export type FilmName = keyof typeof films;
export const filmNames = Object.keys(films) as FilmName[];
export const getFilm = (name: FilmName): FilmPictures => films[name];

const PALETTES = ["dark", "light"] as const;

/** HTML text at a point of a picture. Nothing is ever written into the picture itself. */
export interface FilmLabel {
  /** The point, by its name in the shot (`spots` in scripts/film/shots.mjs). */
  at: string;
  value: string;
  text: string;
  /** Passed a check, or the person. */
  tone?: "pass" | "human";
  /** Hangs below its point instead of standing beside it. On a phone it hangs at the margin of the page. */
  below?: boolean;
}

const round = (value: number) => Number(value.toFixed(2));

/** Where a label stands in all four pictures, and how far it travels with the camera of a clip. film.css picks one. */
function placement(at: string, column: string, { wide, narrow = wide }: FilmPictures): CSSProperties {
  const style: Record<string, string> = {};
  for (const [layout, pictures] of Object.entries({ wide, narrow })) {
    for (const palette of PALETTES) {
      const { spots } = pictures[palette];
      const [[left], [leftEnd]] = spots[column];
      const [[, top], [, topEnd]] = spots[at];
      const name = `--${layout}-${palette}`;
      style[name] = `${top}% auto auto ${left}%`;
      if (leftEnd !== left) style[`${name}-x`] = `${round(leftEnd - left)}cqw`;
      if (topEnd !== top) style[`${name}-y`] = `${round(topEnd - top)}cqh`;
    }
  }
  return style;
}

/** Names the picture of a first screen in the head of the page, because the lazy images below are found late. */
function preloadStill({ wide, narrow }: FilmPictures) {
  for (const palette of PALETTES) {
    const fetch = ({ [palette]: { src } }: FilmLayout, width: string) =>
      preload(src, { as: "image", fetchPriority: "high", media: `(prefers-color-scheme: ${palette}) and ${width}` });
    fetch(wide, narrow ? WIDE : "all");
    if (narrow) fetch(narrow, NARROW);
  }
}

/** What moves in this film, if it has it for every layout and palette. */
export function movesOf({ wide, narrow = wide }: FilmPictures, kind: "clip" | "reel"): Moves | undefined {
  const [wideDark, wideLight, narrowDark, narrowLight] = [wide.dark, wide.light, narrow.dark, narrow.light].map((picture) => picture[kind]);
  if (!wideDark || !wideLight || !narrowDark || !narrowLight) return undefined;
  return { wide: { dark: wideDark, light: wideLight }, narrow: { dark: narrowDark, light: narrowLight } };
}

interface FilmProps {
  film: FilmName;
  /** Says what the picture shows, for readers who do not see it. */
  alt: string;
  labels?: FilmLabel[];
  /** The point at which all labels start, so that they stand in one column. Without it, each starts at its own. */
  column?: string;
  /** The picture of a first screen: it is fetched ahead of everything else, and its clip runs once the page has loaded. */
  first?: boolean;
  /** The windows that get the narrow picture, where it is not the width of a phone that decides. Labels do not follow this. */
  narrowIn?: string;
  className?: string;
}

/**
 * A rendered picture of real data (ADR P-21), drawn from the same shapes and numbers as the 3D models. It has a
 * version for each palette. The other one stays in the page, but the browser never fetches it.
 */
export function Film({ film, alt, labels = [], column, first, narrowIn = NARROW, className = "" }: FilmProps) {
  const pictures = getFilm(film);
  const { wide, narrow } = pictures;
  const clips = first ? movesOf(pictures, "clip") : undefined;
  if (first) preloadStill(pictures);
  return (
    <div className={`film ${className}`}>
      {PALETTES.map((palette) => (
        <picture key={palette} className="film-picture" data-palette={palette}>
          {narrow && <source media={narrowIn} srcSet={narrow[palette].src} width={narrow.size[0]} height={narrow.size[1]} />}
          <img src={wide[palette].src} width={wide.size[0]} height={wide.size[1]} alt={alt} loading="lazy" decoding="async" />
        </picture>
      ))}
      {labels.length > 0 && (
        <div className="film-labels">
          {labels.map(({ at, value, text, tone, below }) => (
            <p key={at} className="film-label" data-tone={tone} data-below={below || undefined} style={placement(at, column ?? at, pictures)}>
              <b>{value}</b> {text}
            </p>
          ))}
        </div>
      )}
      {clips && <FilmClip clips={clips} />}
    </div>
  );
}
