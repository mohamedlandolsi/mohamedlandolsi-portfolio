import { Box3, Euler, InstancedMesh, Matrix4, Mesh, Quaternion, Scene, TorusGeometry, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { addGround, addInstances, addLight, addPlate, createMaterials, mix, touch } from "../kit";
import { NARROW } from "../layout";
import { createRun, ease, seeded, shuffled } from "../run";
import type { CardsData, Model, Point } from "../types";

// Signal Machine as a sorter. One card is one job post: the ones dropped by free checks on the left plate,
// the ones that were routed on the right plate. The last stack goes to a person, so it stands by itself
// in the amber ring.

const WIDTH = 2.5;
const DEPTH = 1.75;
const THICK = 0.12;
/** Height a card adds to its stack, and the distance between two stacks. */
const RISE = 0.165;
const STEP = 3;
/** From the middle of an outer stack to the edge of its plate, and between the two plates. */
const MARGIN = 1.9;
const GAP = 0.9;
/** The ring, and the extra space it needs on both sides. */
const RING = 1.75;
const APART = 0.5;
/** Seconds between two cards, and seconds a card is in the air. */
const EVERY = 0.034;
const FLY = 0.62;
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
    Array.from({ length: stack.count }, () => ({
      stack,
      level: 0,
      start: 0,
      x: stack.x + (random() - 0.5) * 0.14,
      z: (random() - 0.5) * 0.12,
      turn: (random() - 0.5) * 0.16,
      tone: 0.9 + random() * 0.18,
    })),
  );
  // Cards arrive in a mixed order, and each lands on top of its stack as it is then.
  const heights = new Map(stacks.map((stack) => [stack, 0]));
  shuffled(cards.length, random).forEach((index, turn) => {
    const card = cards[index];
    card.level = heights.get(card.stack) ?? 0;
    card.start = 0.1 + turn * EVERY;
    heights.set(card.stack, card.level + 1);
  });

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

  const matrix = new Matrix4();
  const position = new Vector3();
  const rotation = new Quaternion();
  const euler = new Euler();
  const scale = new Vector3();
  const pose = (card: (typeof cards)[number], time: number): number => {
    const part = ease.clamp((time - card.start) / FLY);
    const there = ease.inOut(part);
    const rest = card.level * RISE + THICK / 2 + 0.005;
    position.set(source + (card.x - source) * there, 9.4 + (rest - 9.4) * ease.out(part) + Math.sin(Math.PI * part) * 0.5, card.z);
    rotation.setFromEuler(euler.set((1 - there) * 1.3, card.turn + (1 - there) * 1.1, 0));
    scale.setScalar(part <= 0 ? 0.0001 : Math.min(1, part * 6));
    return there;
  };

  let focus: string | null = null;
  const length = cards.length * EVERY + FLY + 0.5;
  const run = createRun(length, (time) => {
    grey.forEach((card, index) => {
      const there = pose(card, time);
      greyMesh.setMatrixAt(index, matrix.compose(position, rotation, scale));
      const rest = focus === card.stack.part ? colors.itemHi : card.stack.part === "dropped" || focus ? colors.itemDim : colors.itemAlt;
      greyMesh.setColorAt(index, mix.copy(colors.itemHi).lerp(rest, there).multiplyScalar(card.tone));
    });
    lit.forEach((card, index) => {
      pose(card, time);
      litMesh.setMatrixAt(index, matrix.compose(position, rotation, scale));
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
