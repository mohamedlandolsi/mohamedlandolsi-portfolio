import { Box3, BoxGeometry, CylinderGeometry, InstancedMesh, Matrix4, Mesh, Quaternion, Scene, TorusGeometry, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { addGround, addInstances, addLight, createMaterials, mix, touch, turned } from "../kit";
import { NARROW } from "../layout";
import { createRun, ease, seeded } from "../run";
import type { Model, Point, RadarData } from "../types";

// Job Radar as a dish. The sources stand on the rim, every posting of its smallest full run lies in the
// outer ring, the few of a run that may reach the LLM stand behind the second gate, and the block in the
// middle holds the matches of all runs. Only the matches are green: they passed.

const RADIUS = 11;
const TURN = Math.PI * 2;
const LENGTH = 5.6;
/** Walls that get taller towards the middle. */
const GATES = [
  { radius: 7, height: 0.5 },
  { radius: 5, height: 0.72 },
  { radius: 2.75, height: 0.94 },
];

const around = (angle: number, radius: number, y: number): Point => [Math.sin(angle) * radius, y, Math.cos(angle) * radius];
/** What is left of the light at an angle, from 1 down to 0, after the sweep has passed it. */
const afterglow = (angle: number, sweep: number) => Math.exp((((((sweep - angle) % TURN) + TURN) % TURN)) * -2.4);
const nearest = <T extends { angle: number }>(items: T[], angle: number): T =>
  items.reduce((best, item) => (Math.abs(item.angle - angle) < Math.abs(best.angle - angle) ? item : best));

export function createRadar({ sources, postings, toModel, matches }: RadarData): Model {
  const scene = new Scene();
  const materials = createMaterials();
  const { colors } = materials;
  const random = seeded(23);
  const up = new Vector3(0, 1, 0);
  const matrix = new Matrix4();
  const rotation = new Quaternion();
  const one = new Vector3(1, 1, 1);
  const stand = (angle: number, radius: number, y: number) => matrix.compose(new Vector3(...around(angle, radius, y)), rotation.setFromAxisAngle(up, angle), one);

  const dish = new Mesh(new CylinderGeometry(RADIUS, RADIUS - 0.2, 0.6, 128), materials.plate);
  dish.position.y = -0.3;
  dish.receiveShadow = dish.castShadow = true;
  const edge = new Mesh(new TorusGeometry(RADIUS - 0.02, 0.05, 8, 180), materials.edge);
  edge.rotation.x = Math.PI / 2;
  scene.add(dish, edge);

  for (const { radius: r, height: h } of GATES) {
    const wall = new Mesh(turned([[r - 0.09, 0], [r - 0.09, h - 0.05], [r - 0.04, h], [r + 0.04, h], [r + 0.09, h - 0.05], [r + 0.09, 0], [r - 0.09, 0]], 128), materials.edge);
    wall.castShadow = wall.receiveShadow = true;
    scene.add(wall);
  }

  const posts = Array.from({ length: sources }, (_, index) => ({ angle: (index / sources) * TURN }));
  const postMesh = new InstancedMesh(new CylinderGeometry(0.2, 0.24, 1, 16).translate(0, 0.5, 0), materials.item, posts.length);
  posts.forEach(({ angle }, index) => postMesh.setMatrixAt(index, stand(angle, 10.25, 0)));

  // An even scatter over the ring: each dot is a golden angle further, as in a sunflower.
  const inner = 7.35;
  const outer = 9.65;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const dots = Array.from({ length: postings }, (_, index) => ({
    angle: (index * golden) % TURN,
    radius: Math.sqrt(inner ** 2 + ((index + 0.5) / postings) * (outer ** 2 - inner ** 2)),
    tone: 0.8 + random() * 0.4,
  }));
  const dotMesh = new InstancedMesh(new BoxGeometry(0.17, 0.17, 0.17), materials.item, dots.length);
  dots.forEach(({ angle, radius }, index) => dotMesh.setMatrixAt(index, stand(angle, radius, 0.085)));

  // The few in front of the last gate, in two rings.
  const wide = Math.round(toModel * 0.575);
  const few = Array.from({ length: toModel }, (_, index) =>
    index < wide ? { angle: (index / wide) * TURN, radius: 4.4 } : { angle: ((index - wide) / (toModel - wide)) * TURN + 0.1, radius: 3.5 },
  );
  const fewMesh = new InstancedMesh(new RoundedBoxGeometry(0.46, 0.46, 0.46, 2, 0.06), materials.item, few.length);
  few.forEach(({ angle, radius }, index) => fewMesh.setMatrixAt(index, stand(angle, radius, 0.23)));

  // The matches as a block that fits inside the last gate, filled from the bottom.
  const side = Math.ceil(Math.cbrt(matches));
  const pitch = 2.7 / side;
  const cube = pitch - 0.04;
  const block = Array.from({ length: matches }, (_, index) => ({
    x: ((Math.floor(index / side) % side) - (side - 1) / 2) * pitch,
    y: Math.floor(index / side ** 2) * pitch + cube / 2,
    z: ((index % side) - (side - 1) / 2) * pitch,
  }));
  const blockMesh = new InstancedMesh(new RoundedBoxGeometry(cube, cube, cube, 2, cube * 0.14), materials.pass, block.length);
  addInstances(scene, postMesh, dotMesh, fewMesh, blockMesh);
  dotMesh.castShadow = false;

  const bounds = new Box3(new Vector3(-RADIUS, -0.6, -RADIUS), new Vector3(RADIUS, 2.6, RADIUS));
  const light = addLight(scene, bounds, { from: [-0.8, 1, 0.5] });
  const ground = addGround(scene, -2.4, bounds, 0.1);

  const place = new Vector3();
  const size = new Vector3();
  const run = createRun(LENGTH, (time) => {
    // Light sweeps over the dish twice, source by source. It is gone before the model rests.
    const sweep = ease.inOut(ease.clamp(time / LENGTH)) * TURN * 2;
    const bright = ease.clamp(time / 0.5) * ease.clamp((LENGTH - 0.3 - time) / 1.2);
    dots.forEach((dot, index) => {
      mix.copy(colors.item).multiplyScalar(dot.tone).lerp(colors.itemHi, afterglow(dot.angle, sweep) * bright);
      dotMesh.setColorAt(index, mix);
    });
    posts.forEach((post, index) => postMesh.setColorAt(index, mix.copy(colors.itemAlt).lerp(colors.itemHi, afterglow(post.angle, sweep) * bright)));
    few.forEach((item, index) => fewMesh.setColorAt(index, mix.copy(colors.itemAlt).lerp(colors.itemHi, afterglow(item.angle, sweep) * bright)));
    const arrived = ease.clamp((time - 1.2) / 3.4) * block.length;
    rotation.identity();
    block.forEach(({ x, y, z }, index) => {
      const there = ease.out(ease.clamp(arrived - index));
      blockMesh.setMatrixAt(index, matrix.compose(place.set(x, y + (1 - there) * 1.2, z), rotation, size.setScalar(Math.max(0.0001, there))));
    });
    touch(dotMesh, postMesh, fewMesh, blockMesh);
  });

  const outline: Point[] = [[0, 3.1, 0]];
  for (let i = 0; i < 28; i++) outline.push(around((i / 28) * TURN, RADIUS, i % 2 ? -0.6 : 0));
  const labelled = nearest(few.slice(0, wide), 1.91);

  return {
    scene,
    outline,
    // From the rim to the middle, so the labels read from top to bottom in the order of the filter.
    anchors: {
      sources: around(nearest(posts, 2.46).angle, 10.25, 1),
      postings: around(2.28, 8.6, 0.2),
      toModel: around(labelled.angle, labelled.radius, 0.4),
      matches: [1.25, 0.1, 1.25],
    },
    camera: { az: 30, el: 36, fov: 14 },
    pad: (space) => (space < NARROW ? { l: 8, r: 8, t: 14, b: 14 } : { l: 20, r: 20, t: 24, b: 24 }),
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
