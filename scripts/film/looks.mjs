// The two looks of the site (ADR P-20): one model, by night and in the morning. A look gives every role of
// a model (scene.mjs) its material and sets the sky, the haze and the color grade. All pictures share these,
// so they belong to one film. Light is linear: a surface with a `glow` over 1 is a lamp.
//
// A material: `color`, `rough` (0 is a mirror), `mirror` (how much it reflects straight on), `metal`, `glow`.
// `glowSize` is half the edge of a glowing cube, which is then brighter in the middle than at its edges. With `glowFall` 1
// any other glowing shape is brightest where it faces the camera.

import { scale } from "./vector.mjs";

/** Light means yes: only what passed a check gives off light, and the ring of the person who decides. */
const TEAL = [0.16, 1, 0.76];
const AMBER = [1, 0.46, 0.05];

/** The dark palette: black glass in a dark studio. The numbers are how bright the lit parts are. */
export function night({ passed = 1.6, lit = 1.3, path = 5, human = 7, glowSize = 0, glowFall = 0, floor, haze = 0.0008 } = {}) {
  const glass = { color: [0.1, 0.4, 0.33], rough: 0.25 };
  const lamp = { color: [0.4, 0.2, 0.03], rough: 0.3 };
  return {
    materials: {
      plate: { color: [0.004, 0.005, 0.007], rough: 0.13, mirror: 0.055 },
      edge: { color: [0.5, 0.56, 0.64], rough: 0.22, metal: 1 },
      rim: { color: [0.18, 0.42, 0.38], rough: 0.28, metal: 1, glow: scale(TEAL, 0.035), faint: true },
      item: { color: [0.075, 0.085, 0.1], rough: 0.3, mirror: 0.06 },
      lit: { ...glass, glow: scale(TEAL, lit), glowFall },
      passed: { ...glass, mirror: 0.05, glow: scale(TEAL, passed), glowSize, glowFall },
      path: { color: [0.1, 0.4, 0.3], glow: scale(TEAL, path) },
      human: { ...lamp, glow: scale(AMBER, human) },
      humanPath: { color: lamp.color, glow: scale(AMBER, 8) },
      wire: { color: [0.03, 0.035, 0.045], rough: 0.4 },
      floor: { color: [0.003, 0.0035, 0.0045], rough: 0.2, mirror: 0.06, ...floor },
    },
    tone: (brightness) => 0.35 + 1.6 * brightness,
    sky: { top: [0.012, 0.016, 0.024], middle: [0.006, 0.008, 0.012], bottom: [0.001, 0.001, 0.002], curve: 1 },
    background: [0.0035, 0.0045, 0.0065],
    haze: { density: haze, color: [0.9, 0.95, 1], light: [0.002, 0.003, 0.004], depth: 220 },
    limit: 6,
    grade: { exposure: 1.3, bloom: 0.12, halation: 0.05, vignette: 0.35, saturation: 1.12, contrast: 1.16, shadows: [0.96, 1, 1.07], lights: [1.02, 1, 0.98] },
  };
}

/**
 * The light palette: white plaster, green glaze and brass in the first sun. `sky` is the light from outside. With `dull` nothing
 * glitters: far out of focus a small bright reflection is a grainy spot, and the end of a brass line a dark one.
 */
export function morning({ sky = 0.9, dull = false } = {}) {
  const plaster = { color: [0.74, 0.725, 0.7], rough: 0.7, mirror: 0.035 };
  const glaze = { color: [0.012, 0.2, 0.155], rough: dull ? 0.38 : 0.16, mirror: 0.06 };
  const brass = { color: [0.95, 0.56, 0.14], rough: 0.2, metal: 1 };
  return {
    materials: {
      plate: plaster,
      edge: plaster,
      rim: plaster,
      item: { color: [0.7, 0.685, 0.66], rough: 0.65, mirror: 0.035 },
      lit: glaze,
      passed: glaze,
      path: { ...glaze, rough: dull ? 0.4 : 0.25, mirror: 0.05 },
      human: brass,
      humanPath: dull ? { ...brass, rough: 0.55 } : brass,
      wire: { color: [0.42, 0.41, 0.4], rough: 0.5 },
      floor: { color: [0.66, 0.65, 0.63], rough: 0.55, mirror: 0.035 },
      wall: { color: [0.7, 0.69, 0.665], rough: 0.8, mirror: 0.02 },
    },
    tone: () => 1,
    sky: { top: scale([0.62, 0.76, 1], sky), middle: scale([0.5, 0.58, 0.7], sky), bottom: scale([0.3, 0.3, 0.3], sky), curve: 0.7 },
    background: [0.6, 0.66, 0.74],
    limit: 10,
    grade: { exposure: 1.15, bloom: 0.05, halation: 0.02, vignette: 0.12, saturation: 1.18, contrast: 1.12, shadows: [0.97, 1, 1.04], lights: [1.02, 1, 0.97] },
  };
}
