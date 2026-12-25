import type { CSSProperties } from "react";
import { films } from "./pictures";
import type { FilmPictures } from "./types";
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
  /** Ends at its point and stands below it. The others begin there. */
  before?: boolean;
}

/** Where a label stands in all four pictures. film.css picks one. */
function placement({ at }: FilmLabel, { wide, narrow }: FilmPictures): CSSProperties {
  const style: Record<string, string> = {};
  for (const [layout, pictures] of Object.entries({ wide, narrow: narrow ?? wide })) {
    for (const palette of PALETTES) {
      const [[left, top]] = pictures[palette].spots[at];
      style[`--${layout}-${palette}`] = `${top}% auto auto ${left}%`;
    }
  }
  return style;
}

interface FilmProps {
  film: FilmName;
  /** Says what the picture shows, for readers who do not see it. */
  alt: string;
  labels?: FilmLabel[];
  className?: string;
}

/**
 * A rendered picture of real data (ADR P-21), drawn from the same shapes and numbers as the 3D models. It has a
 * version for each palette. The other one stays in the page, but the browser never fetches it.
 */
export function Film({ film, alt, labels = [], className = "" }: FilmProps) {
  const pictures = getFilm(film);
  const { wide, narrow } = pictures;
  return (
    <div className={`film ${className}`} data-narrow={narrow ? "" : undefined}>
      {PALETTES.map((palette) => (
        <picture key={palette} className="film-picture" data-palette={palette}>
          {narrow && <source media="(max-width: 859.98px)" srcSet={narrow[palette].src} width={narrow.size[0]} height={narrow.size[1]} />}
          <img src={wide[palette].src} width={wide.size[0]} height={wide.size[1]} alt={alt} loading="lazy" decoding="async" />
        </picture>
      ))}
      {labels.map((label) => (
        <p key={label.at} className="film-label" data-at={label.at} data-tone={label.tone} data-before={label.before || undefined} style={placement(label, pictures)}>
          <b>{label.value}</b> {label.text}
        </p>
      ))}
    </div>
  );
}
