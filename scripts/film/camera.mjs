// Places the camera of a shot. A camera stands `at` a point and looks `to` another one. Angles are in degrees.
// One that looks straight down says with `up` which side of the picture is its top.

import { add, cross, dot, normalize, scale, subtract } from "./vector.mjs";

const RADIANS = Math.PI / 180;
const UP = [0, 1, 0];

/** Azimuth 0 is the front of a model and turns to the right, elevation 90 is straight above it. */
export function direction(azimuth, elevation) {
  const [a, e] = [azimuth * RADIANS, elevation * RADIANS];
  return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
}

export const orbit = (centre, azimuth, elevation, distance) => add(centre, scale(direction(azimuth, elevation), distance));

/**
 * A camera at this angle that has all points in the picture, as large as they fit. A `zoom` over 1 goes closer.
 * `aside` moves the middle of the picture to the right and up, as a share of half its width and height.
 */
export function fit(points, { azimuth, elevation, angle, zoom = 1, aside = [0, 0] }, ratio) {
  const forward = scale(direction(azimuth, elevation), -1);
  const right = normalize(cross(forward, UP));
  const up = cross(right, forward);
  const half = Math.tan((angle * RADIANS) / 2);
  let centre = points.reduce((sum, point) => add(sum, scale(point, 1 / points.length)), [0, 0, 0]);
  let distance = 40;
  for (let round = 0; round < 40; round++) {
    const at = subtract(centre, scale(forward, distance));
    const seen = points.map((point) => {
      const offset = subtract(point, at);
      const depth = dot(offset, forward) * half;
      return [dot(offset, right) / (depth * ratio), dot(offset, up) / depth];
    });
    const [x, y] = [0, 1].map((axis) => {
      const places = seen.map((place) => place[axis]);
      return { middle: (Math.min(...places) + Math.max(...places)) / 2, size: (Math.max(...places) - Math.min(...places)) / 2 };
    });
    const step = distance * half * 0.8;
    centre = add(centre, add(scale(right, x.middle * step * ratio), scale(up, y.middle * step)));
    distance *= 1 + (Math.max(x.size, y.size) - 1) * 0.8;
  }
  centre = add(centre, add(scale(right, aside[0] * distance * half * ratio), scale(up, aside[1] * distance * half)));
  return { at: subtract(centre, scale(forward, distance / zoom)), to: centre, angle, distance: distance / zoom };
}

/** Where a point stands in the picture, in percent from the left and from the top. The page puts a label there. */
export function spot({ at, to, up: top = UP, angle, shift }, ratio, point) {
  const forward = normalize(subtract(to, at));
  const right = normalize(cross(forward, top));
  const up = cross(right, forward);
  const offset = subtract(point, at);
  const depth = dot(offset, forward) * Math.tan((angle * RADIANS) / 2);
  const x = 50 * (dot(offset, right) / (depth * ratio) - shift[0] + 1);
  const y = 50 * (1 - dot(offset, up) / depth + shift[1]);
  return [Number(x.toFixed(2)), Number(y.toFixed(2))];
}
