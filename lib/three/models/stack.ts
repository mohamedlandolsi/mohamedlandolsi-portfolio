import { Box3, CylinderGeometry, Group, Mesh, MeshBasicMaterial, Scene, SphereGeometry, Vector3, type BufferGeometry, type Material } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { addGround, addLight, addPlate, createMaterials, slab, turned } from "../kit";
import { NARROW } from "../layout";
import { createRun, ease } from "../run";
import type { Model, Point } from "../types";

// The Wavess platform, pulled apart. Shapes stand for parts and never for amounts: three services on top,
// one shared core library with its four jobs in the middle, and under it one database, one queue with its
// workers, and the chain of LLM providers. Nothing here passed a check, so nothing is green.

const COLUMNS = [-6.1, 0, 6.1];
const JOBS = [-6.42, -2.14, 2.14, 6.42];
const WIDTH = 5.2;
const DEPTH = 4.4;
const FRONT = DEPTH / 2;
/** Heights of the three layers once they are apart. */
const TOP = 6.6;
const CORE = 1.6;
const BASE = -3.6;
const LENGTH = 4.2;

const block = (width: number, height: number, depth: number, radius = 0.12) => new RoundedBoxGeometry(width, height, depth, 3, radius).translate(0, height / 2, 0);

export function createStack(): Model {
  const scene = new Scene();
  const materials = createMaterials();
  const { colors } = materials;
  const [top, core, base] = [new Group(), new Group(), new Group()];
  scene.add(top, core, base);
  const part = materials.item.clone();
  const pad = materials.item.clone();
  const rim = materials.item.clone();

  const add = (layer: Group, geometry: BufferGeometry, material: Material, x: number, y: number, z: number, turn = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.y = turn;
    mesh.castShadow = mesh.receiveShadow = true;
    layer.add(mesh);
  };

  // Services: an empty plate each. The name is printed on it as text.
  for (const x of COLUMNS) addPlate(top, { x, width: WIDTH, depth: DEPTH, height: 0.5, radius: 0.7 }, materials.plate, materials.edge);

  // Core: one slab, with one pad for each of its jobs.
  addPlate(core, { width: 17.4, depth: DEPTH, height: 0.8, radius: 0.9 }, materials.plate, rim);
  for (const x of JOBS) add(core, slab(3.86, 2.5, 0.26, 0.45), pad, x, 0, 0);

  // Infrastructure: a database, a queue with a worker on each side, and equal providers in a row.
  const [database, queue, providers] = COLUMNS;
  const z = -0.62;
  for (const x of COLUMNS) addPlate(base, { x, width: WIDTH, depth: DEPTH, height: 0.5, radius: 0.7 }, materials.plate, materials.edge);
  const drum = turned([[0, 1.75], [1.18, 1.75], [1.26, 1.67], [1.26, 1.22], [1.19, 1.17], [1.19, 1.12], [1.26, 1.07], [1.26, 0.64], [1.19, 0.59], [1.19, 0.54], [1.26, 0.49], [1.26, 0]], 48);
  add(base, drum, part, database, 0, z);
  add(base, block(1.5, 1.1, 1.5), part, queue - 1.05, 0, z);
  add(base, block(1.5, 1.1, 1.5), part, queue + 1.05, 0, z);
  add(base, block(0.7, 0.2, 0.2, 0.06), pad, queue, 0.45, z);
  const provider = new CylinderGeometry(0.5, 0.5, 1.1, 6).translate(0, 0.55, 0);
  for (let i = 0; i < 4; i++) add(base, provider, part, providers - 1.74 + i * 1.16, 0, z, Math.PI / 6);
  add(base, block(3.4, 0.16, 0.16, 0.05), pad, providers, 0.45, z);

  // The upper layers float, so their shadows would only stain the ones below.
  for (const layer of [top, core]) layer.traverse((object) => (object.castShadow = false));

  // Every service reaches the core, and the core reaches everything under it.
  const lineMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0.8 });
  const rod = new CylinderGeometry(0.045, 0.045, 1, 8);
  const ball = new SphereGeometry(0.15, 16, 12);
  const links = [
    { from: top, to: core, below: 0.5, wait: 0 },
    { from: core, to: base, below: 0.8, wait: 0.5 },
  ].flatMap(({ from, to, below, wait }) =>
    COLUMNS.flatMap((x) => [x * 0.96 - 1.7, x * 0.96 + 1.7]).map((x, index) => {
      const line = new Mesh(rod, lineMaterial);
      const spark = new Mesh(ball, new MeshBasicMaterial({ transparent: true }));
      scene.add(line, spark);
      return { from, to, below, x, line, spark, start: 1.45 + index * 0.1 + wait, down: index % 2 === 0 };
    }),
  );

  const bounds = new Box3(new Vector3(-8.7, BASE - 0.5, -FRONT), new Vector3(8.7, TOP, FRONT));
  const light = addLight(scene, bounds, { from: [-0.45, 1.25, 0.7] });
  const ground = addGround(scene, BASE - 1.9, bounds, 0.07);

  const run = createRun(LENGTH, (time) => {
    const apart = ease.inOut(ease.clamp(time / 1.5));
    top.position.y = CORE + 0.52 + (TOP - CORE - 0.52) * apart;
    core.position.y = CORE;
    base.position.y = CORE - 2.8 + (BASE - CORE + 2.8) * apart;
    for (const { from, to, below, x, line, spark, start, down } of links) {
      const high = from.position.y - below;
      const low = to.position.y + 0.02;
      const long = Math.max(0.001, high - low);
      line.scale.y = long;
      line.position.set(x, (low + high) / 2, FRONT - 0.5);
      const way = (time - start) / 0.8;
      spark.visible = way > 0 && way < 1;
      spark.material.opacity = Math.sin(Math.PI * ease.clamp(way));
      spark.position.set(x, down ? high - long * way : low + long * way, FRONT - 0.45);
    }
  });

  const outline: Point[] = [];
  for (const x of [-8.7, 8.7]) for (const side of [-FRONT, FRONT]) outline.push([x, BASE - 0.5, side], [x, TOP + 0.1, side], [x, CORE, side]);

  return {
    scene,
    outline,
    anchors: {
      // The names of the services are printed near the front edge of their plates.
      ...Object.fromEntries(COLUMNS.map((x, index): [string, Point] => [`service${index + 1}`, [x - 2.05, TOP + 0.01, 0.95]])),
      topRow: [8.6, TOP, -FRONT],
      coreRow: [8.7, CORE, -FRONT],
      baseRow: [8.6, BASE, -FRONT],
    },
    camera: { az: 24, el: 27, fov: 13 },
    pad: (space) => (space < NARROW ? { l: 10, r: 10, t: 14, b: 14 } : { l: 22, r: 22, t: 22, b: 26 }),
    shadow: light.shadow,
    run,
    setPalette(palette) {
      materials.apply(palette);
      light.apply(palette);
      ground.apply(palette);
      part.color.copy(colors.itemAlt);
      pad.color.copy(colors.itemDim);
      rim.color.copy(colors.itemHi);
      lineMaterial.color.copy(colors.line);
      for (const { spark } of links) spark.material.color.copy(colors.itemHi);
      run.redraw();
    },
  };
}
