// Written by scripts/film/film.mjs. Do not edit.
import type { FilmPictures } from "../types";
import engineCoverNarrowDark from "./engine-cover-narrow-dark.webp";
import engineCoverNarrowLight from "./engine-cover-narrow-light.webp";
import engineCoverWideDark from "./engine-cover-wide-dark.webp";
import engineCoverWideLight from "./engine-cover-wide-light.webp";
import engineWideDark from "./engine-wide-dark.webp";
import engineWideLight from "./engine-wide-light.webp";
import homeNarrowDark from "./home-narrow-dark.webp";
import homeNarrowLight from "./home-narrow-light.webp";
import homeWideDark from "./home-wide-dark.webp";
import homeWideLight from "./home-wide-light.webp";
import leadsWideDark from "./leads-wide-dark.webp";
import leadsWideLight from "./leads-wide-light.webp";
import platformWideDark from "./platform-wide-dark.webp";
import platformWideLight from "./platform-wide-light.webp";
import radarWideDark from "./radar-wide-dark.webp";
import radarWideLight from "./radar-wide-light.webp";
import signalsWideDark from "./signals-wide-dark.webp";
import signalsWideLight from "./signals-wide-light.webp";

export const films = {
  home: {
    wide: {
      size: [1920,1200],
      dark: { src: homeWideDark.src, spots: { rejected: [[81.09,52.08],[81.25,54.03]], passed: [[79.79,68.82],[80.1,68.98]], review: [[78.4,83.39],[78.66,84.17]] }, clip: "/film/home-wide-dark.mp4" },
      light: { src: homeWideLight.src, spots: { rejected: [[81.24,48.29],[81.24,48.29]], passed: [[81.67,65.34],[81.67,65.34]], review: [[78.67,79.79],[78.67,79.79]] }, clip: "/film/home-wide-light.mp4" },
    },
    narrow: {
      size: [800,960],
      dark: { src: homeNarrowDark.src, spots: { rejected: [[68.44,48.5],[68.46,49.87]], passed: [[66.72,65.16],[67.22,65.16]], review: [[64.28,79.08],[64.7,79.64]] }, clip: "/film/home-narrow-dark.mp4" },
      light: { src: homeNarrowLight.src, spots: { rejected: [[69.11,43.86],[69.11,43.86]], passed: [[66.64,61.3],[66.64,61.3]], review: [[64.4,75.57],[64.4,75.57]] }, clip: "/film/home-narrow-light.mp4" },
    },
  },
  engine: {
    wide: {
      size: [1760,902],
      dark: { src: engineWideDark.src, spots: {} },
      light: { src: engineWideLight.src, spots: {} },
    },
  },
  radar: {
    wide: {
      size: [1200,800],
      dark: { src: radarWideDark.src, spots: {} },
      light: { src: radarWideLight.src, spots: {} },
    },
  },
  platform: {
    wide: {
      size: [1200,800],
      dark: { src: platformWideDark.src, spots: {} },
      light: { src: platformWideLight.src, spots: {} },
    },
  },
  signals: {
    wide: {
      size: [1200,800],
      dark: { src: signalsWideDark.src, spots: {} },
      light: { src: signalsWideLight.src, spots: {} },
    },
  },
  leads: {
    wide: {
      size: [1200,800],
      dark: { src: leadsWideDark.src, spots: {} },
      light: { src: leadsWideLight.src, spots: {} },
    },
  },
  "engine-cover": {
    wide: {
      size: [1920,1080],
      dark: { src: engineCoverWideDark.src, spots: {} },
      light: { src: engineCoverWideLight.src, spots: {} },
    },
    narrow: {
      size: [800,960],
      dark: { src: engineCoverNarrowDark.src, spots: {} },
      light: { src: engineCoverNarrowLight.src, spots: {} },
    },
  },
} satisfies Record<string, FilmPictures>;
