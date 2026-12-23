import { Box3, CylinderGeometry, InstancedMesh, Matrix4, Scene, SphereGeometry, Vector3 } from "three";
import { addGround, addInstances, addLight, addPlate, createMaterials, mix, touch } from "../kit";
import { NARROW } from "../layout";
import { createRun, ease, seeded } from "../run";
import type { Model, PinsData, Point } from "../types";

// The pharmacy lead table as a field of pins. One pin is one lead, as tall as its tier: the best leads are
// the hill in the middle and the others stand around it. It is not a map, and no place is a real one.

const COLUMNS = 15;
const STEP = 1.16;
const DEEP = 0.55;
/** Height of a pin, tallest tier first. */
const HEIGHTS = [4.5, 2.6, 1.15];
const LENGTH = 2.6;

export function createPins({ tiers }: PinsData): Model {
  const total = tiers.reduce((sum, tier) => sum + tier.count, 0);
  const rows = total / COLUMNS;
  if (!Number.isInteger(rows) || tiers.length !== HEIGHTS.length) {
    throw new Error(`The pin field has ${HEIGHTS.length} heights and full rows of ${COLUMNS} pins. ${total} pins in ${tiers.length} tiers do not fit`);
  }

  const scene = new Scene();
  const materials = createMaterials();
  const { colors } = materials;
  const random = seeded(150);
  const width = COLUMNS * STEP + 1.1;
  const depth = rows * STEP + 1.1;
  addPlate(scene, { width, depth, height: DEEP, radius: 0.9 }, materials.plate, materials.edge);

  // Places from the top of the hill outwards. Every second row is shifted, so pins hide each other less.
  const places = Array.from({ length: total }, (_, index) => {
    const row = index % rows;
    const x = (Math.floor(index / rows) - (COLUMNS - 1) / 2 + (row % 2 ? 0.25 : -0.25)) * STEP;
    const z = (row - (rows - 1) / 2) * STEP;
    return { x, z, away: Math.hypot(x * 0.78 + 0.6, z * 1.05 + 0.7) };
  }).sort((a, b) => a.away - b.away);
  const pins = tiers
    .flatMap(({ key, count }, tier) => Array.from({ length: count }, () => ({ key, tier })))
    .map((pin, index) => {
      const place = places[index];
      return { ...pin, ...place, height: HEIGHTS[pin.tier], start: place.away * 0.1 + random() * 0.12, tone: 0.94 + random() * 0.12 };
    });

  const best = pins.filter((pin) => pin.tier === 0);
  const others = pins.filter((pin) => pin.tier > 0);
  const head = new SphereGeometry(0.36, 24, 18);
  const stems = new InstancedMesh(new CylinderGeometry(0.055, 0.07, 1, 10).translate(0, 0.5, 0), materials.item, pins.length);
  const bestHeads = new InstancedMesh(head, materials.pass, best.length);
  const otherHeads = new InstancedMesh(head, materials.item, others.length);
  addInstances(scene, stems, bestHeads, otherHeads);

  const bounds = new Box3(new Vector3(-width / 2, -DEEP, -depth / 2), new Vector3(width / 2, 5.4, depth / 2));
  const light = addLight(scene, bounds, { from: [-0.8, 1, 0.65] });
  const ground = addGround(scene, -2.4, bounds, 0.12);

  const matrix = new Matrix4();
  let focus: string | null = null;
  const run = createRun(LENGTH, (time) => {
    pins.forEach((pin, index) => {
      const part = time >= LENGTH ? 1 : ease.clamp((time - pin.start) / 0.9);
      // Grows a little too far and comes back.
      const grown = part === 1 ? 1 : 1 - Math.pow(1 - part, 3) * Math.cos(part * Math.PI * 1.5);
      const height = Math.max(0.001, pin.height * grown);
      const dim = focus !== null && focus !== pin.key;
      stems.setMatrixAt(index, matrix.makeScale(1, height, 1).setPosition(pin.x, 0, pin.z));
      stems.setColorAt(index, dim ? colors.itemDim : colors.line);
      const size = Math.max(0.001, Math.min(1, part * 3));
      matrix.makeScale(size, size, size).setPosition(pin.x, height + 0.1, pin.z);
      // Pins are listed tier by tier, so the best ones come first.
      if (pin.tier === 0) {
        bestHeads.setMatrixAt(index, matrix);
        return;
      }
      otherHeads.setMatrixAt(index - best.length, matrix);
      otherHeads.setColorAt(index - best.length, mix.copy(dim ? colors.itemDim : pin.tier === 1 ? colors.itemAlt : colors.item).multiplyScalar(pin.tone));
    });
    touch(stems, bestHeads, otherHeads);
  });

  const outline: Point[] = [[-0.6, 5.5, -0.6]];
  for (const x of [-width / 2, width / 2]) for (const z of [-depth / 2, depth / 2]) outline.push([x, -DEEP, z], [x, 0, z]);

  // Each tier is named at a pin on the right side of the picture. The last tier stands at the edge, so a
  // pin a little further in is used for it.
  const rightmost = (tier: number) => pins.filter((pin) => pin.tier === tier).sort((a, b) => (b.x - a.x) * Math.cos(0.5) - (b.z - a.z) * Math.sin(0.5));
  const anchors = Object.fromEntries(
    tiers.map(({ key }, tier): [string, Point] => {
      const own = rightmost(tier);
      const pin = own[tier === tiers.length - 1 ? Math.min(4, own.length - 1) : 0];
      return [key, [pin.x, pin.height + 0.3, pin.z]];
    }),
  );

  return {
    scene,
    outline,
    anchors,
    camera: { az: 29, el: 30, fov: 14 },
    pad: (space) => (space < NARROW ? { l: 10, r: 10, t: 14, b: 14 } : { l: 24, r: 24, t: 24, b: 24 }),
    shadow: light.shadow,
    run,
    setPalette(palette) {
      materials.apply(palette);
      light.apply(palette);
      ground.apply(palette);
      run.redraw();
    },
    highlight(part) {
      focus = part;
      run.redraw();
    },
  };
}
