// Camera and light of every picture. A shot gets a model (scene.mjs), the palette, the shape of the picture
// (width by height) and a time from 0 to 1. It answers with the whole scene for tracer.mjs. The still is
// time 0, a clip goes to 1 and back. `spots` are the points of the model at which the page puts its labels.

import { direction, fit, orbit } from "./camera.mjs";
import { morning, night } from "./looks.mjs";
import { dot, length, scale, subtract } from "./vector.mjs";

/** Slow at both ends. The labels of a running clip move by the same curve. */
export const ease = (time) => time * time * time * (time * (time * 6 - 15) + 10);

const SUNLIGHT = [1, 0.84, 0.64];
/** The lamps of the studio are blue, so that the amber ring is the only warm light. */
const BACKLIGHT = [0.72, 0.86, 1.12];
const SIDELIGHT = [0.8, 0.95, 1.2];
const TOPLIGHT = [0.8, 1, 1.3];

const dress = ({ parts }, look) => parts.map(({ shape, role, tone, matrix }) => ({ shape, matrix, material: role, tone: role === "item" ? look.tone(tone) : 1 }));
const ground = (height, more) => ({ normal: [0, 1, 0], distance: height, material: "floor", ...more });

/* The first screen of the home page: the tower of the sieve from close by, its last plates and the ring. */

/**
 * The labels stand in one column, `clear` of the small plate. `along` is the place on the lower edge of the last big
 * plate that is right above it.
 */
function homeSpots({ anchors, data }, along, clear = 0) {
  const [side, height] = anchors[data.levels.at(-1).key];
  const [right, plate, back] = anchors.passed;
  return {
    rejected: [side + 0.4, height - 0.5, along],
    passed: [right + clear, plate, back - clear],
    review: orbit([0, anchors.review[1], 0], 135, 0, 4.7),
  };
}

/** The lens moves: the focus travels from the companies that passed up to the rules that rejected the others. */
function homeAtNight(model, ratio, time) {
  const look = night({ passed: 2.3, glowSize: 0.4, haze: 0.003 });
  const { passed, review } = model.anchors;
  const tall = ratio < 1;
  const moved = ease(time);
  const azimuth = 45 - 6 * moved;
  const centre = [0, tall ? -37 : -36, 0];
  const middle = [0, -26, 0];
  return {
    ...look,
    parts: dress(model, look),
    planes: [ground(review[1] - 1.1, { quiet: true })],
    camera: {
      at: orbit(centre, azimuth, 21, (tall ? 41 : 37) - 2 * moved),
      to: centre,
      angle: tall ? 47 : 48,
      lens: 1.7,
      squeeze: 0.7,
      focus: [0, passed[1] + 0.5 + 13 * moved, 0],
      shift: [tall ? 0 : -0.41, 0],
    },
    lamps: [
      { at: orbit([0, -28, 0], azimuth + 180, 20, 62), to: [0, -28, 0], width: 56, height: 26, light: scale(BACKLIGHT, 6), soft: 0.95 },
      { at: orbit([0, -20, 0], azimuth - 115, 12, 40), to: middle, width: 5, height: 60, light: scale(SIDELIGHT, 3), soft: 0.7 },
      { at: orbit([0, -20, 0], azimuth + 120, 8, 40), to: middle, width: 5, height: 60, light: scale(SIDELIGHT, 2.4), soft: 0.7 },
      { at: [0, 34, 0], to: [0, 0, 0], width: 22, height: 22, light: scale(TOPLIGHT, 0.8), soft: 0.4, haze: true },
    ],
    // A shaft of light falls through the holes of all plates, the way the companies take.
    sun: { towards: [0, 1, 0], size: 0.5, light: scale([0.75, 1, 1.1], 75), window: { at: [0, 0, 0], up: [0, 0, 1], distance: 30, width: 2.7, height: 2.7, bar: 0 } },
    spots: homeSpots(model, 3 + 2 * moved),
  };
}

/**
 * The sun moves: the light of a window crosses the model. The camera stands still. The sun is so low and the window so
 * wide that no shadow of a plate, the ring or a bar falls where a label stands, and the wall behind the words stays in the shade.
 */
function homeInTheMorning(model, ratio, time) {
  const look = morning({ sky: 0.7 });
  const { review } = model.anchors;
  const tall = ratio < 1;
  const moved = ease(time);
  const azimuth = 45;
  const centre = [0, tall ? -38.5 : -37, 0];
  return {
    ...look,
    parts: dress(model, look),
    planes: [ground(review[1] - 0.5), { normal: direction(azimuth, 0), distance: -34, material: "wall" }],
    camera: { at: orbit(centre, azimuth, 22, tall ? 60 : 58), to: centre, angle: 34, lens: 0.6, squeeze: 1, focus: [0, -40, 0], shift: [tall ? 0 : -0.42, 0] },
    lamps: [],
    sun: {
      towards: direction(azimuth - 72 + 12 * moved, 14),
      size: 0.55,
      light: scale(SUNLIGHT, 18),
      window: { at: [-1.8, -26, -0.8], distance: 90, width: 36, height: 60, bar: 1.5 },
    },
    spots: homeSpots(model, 2, tall ? 0 : 0.75),
  };
}

/* The pictures of the projects, and the covers of their case studies. */

/** Three lamps behind and beside a model, one above it, as far away as the camera. */
function studio(model, height, camera, { azimuth, elevation, back = 1.6, backElevation = elevation, side, top = 0.5, glow }) {
  const look = night({ passed: 1.7, lit: 1.35, path: 4, human: 5.5, glowFall: 1, floor: { rough: 0.6, mirror: 0.015 }, ...glow });
  const { to, distance } = camera;
  const strip = (from, above, light) => ({ at: orbit(to, azimuth + from, above, distance * 0.9), to, width: distance * 0.12, height: distance * 0.9, light: scale(SIDELIGHT, light), soft: 0.7 });
  return {
    ...look,
    parts: dress(model, look),
    planes: [ground(height, { quiet: true })],
    camera: { ...camera, squeeze: 0.7 },
    lamps: [
      { at: orbit(to, azimuth + 180, backElevation, distance * 1.5), to, width: distance * 1.3, height: distance * 0.4, light: scale(BACKLIGHT, back), soft: 0.95 },
      strip(-110, 14, side ?? 5),
      strip(115, 10, side ?? 4),
      { at: orbit(to, 0, 89, distance * 1.1), to, width: distance * 0.5, height: distance * 0.5, light: scale(TOPLIGHT, top), soft: 0.7 },
    ],
  };
}

/** The room of the first screen: a wall behind the model, and the sun from the left through a window as wide as the model. */
function daylight(model, height, camera, { azimuth }) {
  const look = morning({ sky: 0.8 });
  const reach = Math.max(...model.outline.map(([x]) => Math.abs(x)));
  const towards = direction(azimuth, 0);
  const back = Math.min(...model.outline.map((point) => dot(point, towards)));
  return {
    ...look,
    parts: dress(model, look),
    planes: [ground(height), { normal: towards, distance: back - reach * 0.5, material: "wall" }],
    camera: { ...camera, squeeze: 1 },
    lamps: [],
    sun: {
      towards: direction(azimuth - 62, 27),
      size: 0.55,
      light: scale(SUNLIGHT, 11),
      window: { at: [0, 0, 0], distance: 60, width: reach * 1.05, height: reach * 0.75, bar: reach * 0.045 },
    },
  };
}

/** The whole model, seen from the same side in both palettes. `height` is where the floor lies. */
const project =
  ({ height, dark, light }) =>
  (model, palette, ratio) => {
    const view = palette === "dark" ? dark : light;
    const camera = fit(model.outline, view, ratio);
    const lit = { ...camera, lens: (0.35 * camera.distance) / 60, focus: camera.to, shift: [0, 0] };
    return palette === "dark" ? studio(model, height, lit, view) : daylight(model, height, lit, view);
  };

/** Close to one part of a model, which is sharp. Everything behind it is not. */
const cover =
  ({ height, focus, wide, tall }) =>
  (model, palette, ratio) => {
    const { at, to, angle, shift } = ratio < 1 ? tall : wide;
    const distance = length(subtract(to, at));
    const camera = { at, to, angle, distance, focus, shift, lens: ((palette === "dark" ? 1.15 : 1) * distance) / 60 };
    const view = { azimuth: 60, elevation: 20 };
    return palette === "dark" ? studio(model, height, camera, view) : daylight(model, height, camera, view);
  };

export const shots = {
  home: (model, palette, ratio, time) => (palette === "dark" ? homeAtNight(model, ratio, time) : homeInTheMorning(model, ratio, time)),
  engine: project({
    height: -2.6,
    dark: { azimuth: 24, elevation: 20, angle: 22, aside: [0.02, -0.06] },
    light: { azimuth: 24, elevation: 24, angle: 20, zoom: 0.98, aside: [0.02, -0.04] },
  }),
  radar: project({
    height: -2.4,
    dark: { azimuth: 30, elevation: 22, angle: 24, zoom: 1.2, back: 3, side: 11, top: 5, glow: { glowSize: 0.26 } },
    light: { azimuth: 30, elevation: 26, angle: 22, zoom: 1.05 },
  }),
  platform: project({
    height: -5.5,
    dark: { azimuth: 28, elevation: 20, angle: 22, zoom: 0.98, back: 7, backElevation: 14, side: 13, top: 9 },
    light: { azimuth: 28, elevation: 18, angle: 20, zoom: 0.92 },
  }),
  signals: project({
    height: -2.6,
    dark: { azimuth: 26, elevation: 18, angle: 22, back: 6, backElevation: 12, side: 13, top: 7 },
    light: { azimuth: 26, elevation: 17, angle: 20 },
  }),
  leads: project({
    height: -2.4,
    dark: { azimuth: 32, elevation: 17, angle: 22, zoom: 1.12, back: 1.2, side: 12, top: 5, glow: { passed: 1.5 } },
    light: { azimuth: 32, elevation: 20, angle: 20, zoom: 1.08 },
  }),
  // The ring of my review is sharp, and the workflow that leads to it lies behind it.
  "engine-cover": cover({
    height: -2.6,
    focus: [20.8, 1.3, 6.7],
    wide: { at: [33.5, 6.2, 15], to: [14, 0.7, 5.5], angle: 34, shift: [-0.3, 0] },
    tall: { at: [35.5, 6.2, 13.2], to: [15, 1.2, 4.6], angle: 36, shift: [0.02, 0] },
  }),
};
