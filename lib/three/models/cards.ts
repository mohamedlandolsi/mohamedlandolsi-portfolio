import { Box3, InstancedMesh, Mesh, Scene, TorusGeometry, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { addGround, addInstances, addLight, addPlate, createMaterials, mix, touch } from "../kit";
import { NARROW } from "../layout";
import { createRun, seeded } from "../run";
import type { CardsData, Model, Point } from "../types";
import { CARD, createFlight, deal, flightTime, scatter } from "./flight";

// Signal Machine as a sorter. One card is one job post: the ones dropped by free checks on the left plate,
// the ones that were routed on the right plate. The last stack goes to a person, so it stands by itself
// in the amber ring.

const { width: WIDTH, depth: DEPTH, thick: THICK, rise: RISE } = CARD;
/** The distance between two stacks. */
const STEP = 3;
/** From the middle of an outer stack to the edge of its plate, and between the two plates. */
const MARGIN = 1.9;
const GAP = 0.9;
/** The ring, and the extra space it needs on both sides. */
const RING = 1.75;
const APART = 0.5;
const AZIMUTH = 24;

export function createCards({ dropped, routed, person }: CardsData): Model {
  const scene = new Scene();
  const materials = createMaterials();
  const { colors } = materials;
  const random = seeded(100);

  const droppedWidth = (dropped.length - 1) * STEP + MARGIN * 2;
  const routedWidth = routed.length * STEP + MARGIN * 2 + APART * 2;
  const left = -(droppedWidth + GAP + routedWidth) / 2;
  const right = -left - routedWidth;
  /** Where the cards come from: above the space between the plates. */
  const source = right - GAP / 2;
  for (const [start, width] of [
    [left, droppedWidth],
    [right, routedWidth],
  ]) {
    addPlate(scene, { x: start + width / 2, width, depth: 5.2, height: 0.5, radius: 0.6 }, materials.plate, materials.edge);
  }

  const stacks = [
    ...dropped.map((count, index) => ({ count, part: "dropped", x: left + MARGIN + index * STEP })),
    ...routed.map((count, index) => ({ count, part: "routed", x: right + MARGIN + index * STEP })),
    { count: person, part: "person", x: right + MARGIN + routed.length * STEP + APART },
  ];
  const cards = stacks.flatMap((stack) =>
    Array.from({ length: stack.count }, () => {
      const { x, ...rest } = scatter(random);
      return { stack, level: 0, start: 0, x: stack.x + x, ...rest };
    }),
  );
  deal(cards, random);

  const lit = cards.filter((card) => card.stack.part === "person");
  const grey = cards.filter((card) => card.stack.part !== "person");
  const shape = new RoundedBoxGeometry(WIDTH, THICK, DEPTH, 2, 0.055);
  const litMesh = new InstancedMesh(shape, materials.pass, lit.length);
  const greyMesh = new InstancedMesh(shape, materials.item, grey.length);
  addInstances(scene, greyMesh, litMesh);

  const ring = new Mesh(new TorusGeometry(RING, 0.11, 12, 80), materials.human);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(stacks[stacks.length - 1].x, 0.12, 0);
  ring.castShadow = true;
  scene.add(ring);

  const tallest = Math.max(...stacks.map((stack) => stack.count)) * RISE;
  const bounds = new Box3(new Vector3(left, -0.5, -2.6), new Vector3(-left, tallest, 2.6));
  const light = addLight(scene, bounds, { from: [-0.85, 1.1, 0.75] });
  const ground = addGround(scene, -2.6, bounds, 0.08);

  const { matrix, pose } = createFlight(source);

  let focus: string | null = null;
  const run = createRun(flightTime(cards.length), (time) => {
    grey.forEach((card, index) => {
      const there = pose(card, time);
      greyMesh.setMatrixAt(index, matrix);
      const rest = focus === card.stack.part ? colors.itemHi : card.stack.part === "dropped" || focus ? colors.itemDim : colors.itemAlt;
      greyMesh.setColorAt(index, mix.copy(colors.itemHi).lerp(rest, there).multiplyScalar(card.tone));
    });
    lit.forEach((card, index) => {
      pose(card, time);
      litMesh.setMatrixAt(index, matrix);
    });
    touch(greyMesh, litMesh);
  });

  const outline: Point[] = stacks.map((stack) => [stack.x, stack.count * RISE + 0.2, -0.9]);
  for (const x of [left, -left]) for (const z of [-2.6, 2.6]) for (const y of [-0.5, 0]) outline.push([x, y, z]);

  // The tallest stack stands for its group: the line from its top runs over all the others.
  const top = (part: string): Point => {
    const { x, count } = stacks.filter((stack) => stack.part === part).reduce((best, stack) => (stack.count > best.count ? stack : best));
    return [x + WIDTH / 2, count * RISE, 0];
  };
  const angle = (AZIMUTH * Math.PI) / 180;

  return {
    scene,
    outline,
    anchors: {
      dropped: top("dropped"),
      routed: top("routed"),
      person: [ring.position.x + RING * Math.cos(angle), 0.12, -RING * Math.sin(angle)],
    },
    camera: { az: AZIMUTH, el: 24, fov: 14 },
    pad: (space) => (space < NARROW ? { l: 8, r: 8, t: 14, b: 14 } : { l: 18, r: 18, t: 24, b: 24 }),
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
