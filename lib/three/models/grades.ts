import { Box3, InstancedMesh, Scene, Vector3, type BufferGeometry, type Material } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { addGround, addInstances, addLight, addPlate, createMaterials, mix, slab, touch } from "../kit";
import { NARROW } from "../layout";
import { createRun, seeded } from "../run";
import type { GradesData, Model, Point } from "../types";
import { CARD, createFlight, deal, flightTime, scatter } from "./flight";

// The prediction scorecard: one card is one prediction, in the stack of its grade, in the look of the grade squares. A card
// whose grade I changed sticks out of its stack and has an amber edge.

const { width: WIDTH, depth: DEPTH, thick: THICK, rise: RISE } = CARD;
const STEP = 3.4;
/** From the middle of an outer stack to the edge of the plate. */
const MARGIN = 2;
const PLATE = 5.2;
/** How far a changed card sticks out towards the reader. */
const OUT = 0.5;

/** A flat frame around `width` and `depth`, with its middle at 0. */
const frame = (width: number, depth: number, height: number, edge: number): BufferGeometry =>
  slab(width, depth, height, 0.09, { hole: [width - edge * 2, depth - edge * 2, 0.05], bevel: 0.012 }).translate(0, -height / 2, 0);

export function createGrades({ stacks }: GradesData): Model {
  const scene = new Scene();
  const materials = createMaterials();
  const { colors } = materials;
  const random = seeded(53);

  const width = (stacks.length - 1) * STEP + MARGIN * 2;
  const xOf = (index: number) => (index - (stacks.length - 1) / 2) * STEP;
  addPlate(scene, { width, depth: PLATE, height: 0.5, radius: 0.6 }, materials.plate, materials.edge);

  const cards = stacks.flatMap((stack, index) =>
    Array.from({ length: stack.count }, () => {
      const { x, ...rest } = scatter(random);
      return { stack, level: 0, start: 0, x: xOf(index) + x, ...rest };
    }),
  );
  deal(cards, random);
  // The changed ones lie at even distances in their stack.
  const isChanged = ({ stack, level }: (typeof cards)[number]) =>
    Array.from({ length: stack.changed }, (_, index) => Math.round((stack.count * (index + 1)) / (stack.changed + 1))).includes(level);
  const changed = cards.filter(isChanged);
  for (const card of changed) {
    card.z += OUT;
    card.turn *= 0.3;
  }

  const whole = new RoundedBoxGeometry(WIDTH, THICK, DEPTH, 2, 0.055);
  const half = (side: number) => new RoundedBoxGeometry(WIDTH / 2, THICK, DEPTH, 2, 0.04).translate((side * WIDTH) / 4, 0, 0);
  const of = (grade: string) => cards.filter(({ stack }) => stack.grade === grade);
  /** Some of the cards, in one shape and one look. A color is needed only for the plain material. */
  const layer = (members: typeof cards, shape: BufferGeometry, material: Material, color?: keyof typeof colors) => {
    const mesh = new InstancedMesh(shape, material, members.length);
    addInstances(scene, mesh);
    return { members, mesh, color };
  };
  const layers = [
    layer(of("right"), whole, materials.pass),
    layer(of("half"), half(-1), materials.pass),
    layer(of("half"), half(1), materials.item, "item"),
    layer(of("wrong"), whole, materials.item, "ink"),
    layer(of("none"), frame(WIDTH, DEPTH, 0.06, 0.09), materials.item, "item"),
    layer(changed, frame(WIDTH + 0.14, DEPTH + 0.14, THICK + 0.03, 0.09), materials.human),
  ];

  const tallest = Math.max(...stacks.map(({ count }) => count)) * RISE;
  const bounds = new Box3(new Vector3(-width / 2, -0.5, -PLATE / 2), new Vector3(width / 2, tallest, PLATE / 2));
  const light = addLight(scene, bounds, { from: [-0.85, 1.1, 0.75] });
  const ground = addGround(scene, -2.6, bounds, 0.08);

  const { matrix, pose } = createFlight(0);
  const run = createRun(flightTime(cards.length), (time) => {
    for (const { members, mesh, color } of layers) {
      members.forEach((card, index) => {
        pose(card, time);
        mesh.setMatrixAt(index, matrix);
        if (color) mesh.setColorAt(index, mix.copy(colors[color]).multiplyScalar(card.tone));
      });
      touch(mesh);
    }
  });

  const outline: Point[] = stacks.map(({ count }, index) => [xOf(index), count * RISE + 0.2, -0.9]);
  for (const x of [-width / 2, width / 2]) for (const z of [-PLATE / 2, PLATE / 2]) for (const y of [-0.5, 0]) outline.push([x, y, z]);

  // A line from a label to its stack would cross the tall one, so the labels stand together beside the plate, each with the
  // square of its grade.
  const beside: Point = [width, tallest * 0.9, 0];

  return {
    scene,
    outline,
    anchors: Object.fromEntries(stacks.map(({ grade }) => [grade, beside])),
    camera: { az: 24, el: 24, fov: 14 },
    pad: (space) => (space < NARROW ? { l: 8, r: 8, t: 10, b: 10 } : { l: 14, r: 14, t: 16, b: 16 }),
    shadow: light.shadow,
    run,
    setPalette(palette) {
      materials.apply(palette);
      light.apply(palette);
      ground.apply(palette);
      run.redraw();
    },
  };
}
