import {
  Box3,
  BufferGeometry,
  CubicBezierCurve3,
  CylinderGeometry,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  Quaternion,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { addGround, addInstances, addLight, addPlate, createMaterials, mix, touch, turned } from "../kit";
import { NARROW } from "../layout";
import { createRun, ease } from "../run";
import type { CityData, Model, NodeShape, Palette, Point } from "../types";

// A real n8n workflow standing up: every node of the public export at its place on the canvas, every link,
// one plate per stage. Light runs through it in the order of execution. The main path stays green, the rest
// goes back to grey, and where my review follows it, the path ends at the amber ring.

/** Canvas pixels per scene unit, and half the side of a node on the canvas. */
const UNIT = 100;
const HALF_NODE = 48;
const PLATE = 0.5;
/** Space around the nodes of a stage. The wider lip in front carries the name. */
const MARGIN = 1.12;
const LIP = 1.5;
const NODE = 1.24;
/** How far the rest steps back while one stage is chosen, and how much lighter its plate gets. */
const BACK = 0.5;
const FORWARD = 0.09;
/** Seconds between two steps of the run, and seconds light needs for one link. */
const STEP = 0.24;
const TRAVEL = 0.42;
/** How far a link bends upwards to clear a node. */
const OVER = 2.3;

const SHAPES: Record<NodeShape, () => BufferGeometry> = {
  store: () => turned([[0, 0.82], [0.44, 0.82], [0.5, 0.77], [0.5, 0.58], [0.455, 0.555], [0.455, 0.53], [0.5, 0.505], [0.5, 0.32], [0.455, 0.295], [0.455, 0.27], [0.5, 0.245], [0.5, 0]], 28),
  code: () => new RoundedBoxGeometry(1, 0.62, 1, 3, 0.12).translate(0, 0.31, 0),
  branch: () => new RoundedBoxGeometry(0.74, 0.34, 0.74, 3, 0.08).rotateY(Math.PI / 4).translate(0, 0.17, 0),
  trigger: () => turned([[0, 0.56], [0.2, 0.52], [0.36, 0.42], [0.46, 0.27], [0.5, 0.1], [0.5, 0]], 28),
};
const SHAPE_COLOR = { store: "itemAlt", code: "item", branch: "item", trigger: "itemHi" } as const;

/** Thin tubes along curves, with a color per point, so a link can change color without its own material. */
function createTubes(curves: { curve: CubicBezierCurve3; radius: number }[]) {
  const STEPS = 26;
  const SIDES = 6;
  const PER_CURVE = (STEPS + 1) * SIDES;
  const position = new Float32Array(curves.length * PER_CURVE * 3);
  const index: number[] = [];
  const up = new Vector3(0, 1, 0);
  const centre = new Vector3();
  const side = new Vector3();
  let next = 0;
  curves.forEach(({ curve, radius }, item) => {
    for (let step = 0; step <= STEPS; step++) {
      curve.getPoint(step / STEPS, centre);
      curve.getTangent(step / STEPS, side).cross(up).normalize();
      for (let corner = 0; corner < SIDES; corner++) {
        const angle = (corner / SIDES) * Math.PI * 2;
        const across = Math.cos(angle) * radius;
        position[next++] = centre.x + side.x * across;
        position[next++] = centre.y + Math.sin(angle) * radius;
        position[next++] = centre.z + side.z * across;
        if (step === STEPS) continue;
        const a = item * PER_CURVE + step * SIDES + corner;
        const b = item * PER_CURVE + step * SIDES + ((corner + 1) % SIDES);
        index.push(a, a + SIDES, b, b, a + SIDES, b + SIDES);
      }
    }
    // The far end is closed. The way to my review ends in the open.
    const end = (item + 1) * PER_CURVE - SIDES;
    for (let corner = 2; corner < SIDES; corner++) index.push(end, end + corner, end + corner - 1);
  });
  const geometry = new BufferGeometry();
  const color = new Float32BufferAttribute(position.length, 3);
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", color);
  geometry.setIndex(index);
  return {
    mesh: new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true })),
    paint(item: number) {
      for (let i = item * PER_CURVE; i < (item + 1) * PER_CURVE; i++) color.setXYZ(i, mix.r, mix.g, mix.b);
      color.needsUpdate = true;
    },
  };
}

type Place = { x: number; z: number };

/**
 * The curve n8n draws between two nodes. A link back to the start of the next row flies over the plates.
 * It leaves and lands almost upright, so it does not run through the names. `lift` is how high the others rise.
 */
function linkCurve(from: Place, to: Place, lift = 0): CubicBezierCurve3 {
  const y = 0.16;
  const start = from.x + 0.5;
  const end = to.x - 0.5;
  if (end < start - 6) {
    return new CubicBezierCurve3(new Vector3(from.x, 0.5, from.z), new Vector3(from.x - 0.5, 6.5, from.z), new Vector3(to.x + 0.5, 6.5, to.z), new Vector3(to.x, 0.9, to.z));
  }
  const bend = end < start + 0.2 ? 0.9 : Math.max(0.35, (end - start) / 2);
  return new CubicBezierCurve3(new Vector3(start, y, from.z), new Vector3(start + bend, y + lift, from.z), new Vector3(end - bend, y + lift, to.z), new Vector3(end, y, to.z));
}

/** On the main path a link goes over a node that is not on its way. On the canvas of n8n it runs through behind it. */
function clearCurve(from: Place, to: Place, nodes: Place[]): CubicBezierCurve3 {
  const curve = linkCurve(from, to);
  const others = nodes.filter((node) => node !== from && node !== to);
  const meets = curve.getPoints(40).some((point) => point.y < 1 && others.some((node) => Math.abs(node.x - point.x) < NODE / 2 && Math.abs(node.z - point.z) < NODE / 2));
  return meets ? linkCurve(from, to, OVER) : curve;
}

/** Steps from the start of the workflow: a node runs after everything that feeds it. */
function executionOrder(before: { node: number; link: number }[][]): number[] {
  const depth: number[] = [];
  const open = new Set<number>();
  const visit = (node: number): number => {
    if (depth[node] !== undefined) return depth[node];
    if (open.has(node)) return 0; // The workflow loops back here.
    open.add(node);
    depth[node] = Math.max(-1, ...before[node].map((link) => visit(link.node))) + 1;
    return depth[node];
  };
  before.forEach((_, node) => visit(node));
  return depth;
}

export function createCity(data: CityData): Model {
  const scene = new Scene();
  const materials = createMaterials();
  const { colors } = materials;

  const centre = (values: number[]) => ((Math.min(...values) + Math.max(...values)) / 2 + HALF_NODE) / UNIT;
  const middle = { x: centre(data.nodes.map((node) => node.x)), z: centre(data.nodes.map((node) => node.y)) };
  const nodes = data.nodes.map((node) => ({ x: (node.x + HALF_NODE) / UNIT - middle.x, z: (node.y + HALF_NODE) / UNIT - middle.z, stage: node.stage, shape: node.shape }));
  const reach = { x: Math.max(...nodes.map((node) => node.x)), z: Math.max(...nodes.map((node) => node.z)) };

  const plates = [...new Set(nodes.map((node) => node.stage))].map((stage) => {
    const own = nodes.filter((node) => node.stage === stage);
    const x0 = Math.min(...own.map((node) => node.x)) - MARGIN;
    const x1 = Math.max(...own.map((node) => node.x)) + MARGIN;
    const z0 = Math.min(...own.map((node) => node.z)) - MARGIN;
    const z1 = Math.max(...own.map((node) => node.z)) + MARGIN + LIP;
    // Its own copies of both materials, so one stage can be brought forward.
    const plate: MeshStandardMaterial = materials.plate.clone();
    const edge: MeshStandardMaterial = materials.edge.clone();
    addPlate(scene, { x: (x0 + x1) / 2, z: (z0 + z1) / 2, width: x1 - x0, depth: z1 - z0, height: PLATE, radius: 0.42 }, plate, edge);
    return { stage, name: `stage${stage}`, plate, edge, x0, x1, z0, z1 };
  });
  /** The stage or the ring a reader chose. The others step back. */
  let chosen: string | null = null;
  const isBack = (...stages: number[]) => chosen !== null && !stages.some((stage) => `stage${stage}` === chosen);

  const matrix = new Matrix4();
  const meshes = (Object.keys(SHAPES) as NodeShape[]).map((shape) => {
    const own = nodes.flatMap((node, index) => (node.shape === shape ? [index] : []));
    const mesh = new InstancedMesh(SHAPES[shape](), materials.item, own.length);
    own.forEach((node, index) => mesh.setMatrixAt(index, matrix.makeScale(NODE, NODE, NODE).setPosition(nodes[node].x, 0, nodes[node].z)));
    return { shape, own, mesh };
  });
  addInstances(scene, ...meshes.map(({ mesh }) => mesh));

  const before = nodes.map((): { node: number; link: number }[] => []);
  data.links.forEach(([from, to], link) => before[to].push({ node: from, link }));
  const depth = executionOrder(before);

  // The main path: the longest chain that ends at the last node of the run.
  const mainNodes = new Set<number>([data.end]);
  const mainLinks = new Set<number>();
  for (let node = data.end; before[node].length > 0; ) {
    const step = before[node].reduce((best, link) => (depth[link.node] > depth[best.node] ? link : best));
    if (mainNodes.has(step.node)) break;
    mainNodes.add(step.node);
    mainLinks.add(step.link);
    node = step.node;
  }

  interface Link {
    curve: CubicBezierCurve3;
    main: boolean;
    /** The last link, which leads to my review. */
    human?: boolean;
    start: number;
  }
  const links = data.links.map(([from, to], link): Link => {
    const main = mainLinks.has(link);
    return { curve: main ? clearCurve(nodes[from], nodes[to], nodes) : linkCurve(nodes[from], nodes[to]), main, start: depth[from] * STEP };
  });
  const last = nodes[data.end];
  const review = data.review ? new Vector3(reach.x + 3.5, 1.3, last.z) : null;
  if (review) {
    const curve = new CubicBezierCurve3(
      new Vector3(last.x + 0.2, 0.16, last.z - 0.4),
      new Vector3(last.x + 1.6, 0.16, last.z - 2.1),
      new Vector3(review.x - 2.6, 0.16, last.z - 1.9),
      new Vector3(review.x - 0.5, 0.16, last.z - 0.35),
    );
    links.push({ curve, main: true, human: true, start: (depth[data.end] + 1) * STEP });
  }
  const tubes = createTubes(links.map(({ curve, main }) => ({ curve, radius: main ? 0.07 : 0.042 })));
  const sparkMaterial = new MeshBasicMaterial();
  const sparks = new InstancedMesh(new SphereGeometry(0.17, 12, 10), sparkMaterial, links.length);
  sparks.frustumCulled = false;
  scene.add(tubes.mesh, sparks);

  if (review) {
    const stand = new Mesh(new CylinderGeometry(1.75, 1.7, PLATE, 64), materials.plate);
    stand.position.set(review.x, -PLATE / 2, review.z);
    stand.receiveShadow = stand.castShadow = true;
    const ring = new Mesh(new TorusGeometry(1.1, 0.15, 14, 64), materials.human);
    ring.position.copy(review);
    ring.rotation.y = Math.PI / 2.6;
    ring.castShadow = true;
    scene.add(stand, ring);
  }

  const bounds = new Box3(new Vector3(-reach.x - 1.2, -PLATE, -reach.z - 1.2), new Vector3(review ? review.x + 1.8 : reach.x + 1.4, 1.4, reach.z + 1.2 + LIP));
  const light = addLight(scene, bounds, { from: [-0.6, 1.25, 0.35], softness: 3 });
  const ground = addGround(scene, -2.6, bounds, 0.1);

  let palette: Palette;
  const point = new Vector3();
  const upright = new Quaternion();
  const size = new Vector3();
  const length = (Math.max(...depth) + 2) * STEP + TRAVEL + 0.9;
  const run = createRun(
    length,
    (time) => {
      const resting = time >= length;
      for (const { shape, own, mesh } of meshes) {
        own.forEach((node, index) => {
          const main = mainNodes.has(node);
          mix.copy(main ? colors[SHAPE_COLOR[shape]] : colors.itemDim);
          // A node flashes when light reaches it. The main path keeps a part of it, and on pale plates nearly all.
          const age = resting ? Infinity : time - depth[node] * STEP - TRAVEL * 0.8;
          const kept = !main ? 0 : palette.dark ? 0.42 : 0.9;
          if (age > 0) mix.lerp(colors.pass, Math.max(Math.exp(-age * 2.6), kept));
          if (isBack(nodes[node].stage)) mix.lerp(colors.plate, BACK);
          mesh.setColorAt(index, mix);
        });
      }
      links.forEach(({ curve, main, human, start }, index) => {
        mix.copy(colors.line);
        if (main && (resting || time > start + TRAVEL)) mix.lerp(human ? colors.human : colors.pass, 0.78);
        // A link belongs to the stages at both of its ends, the last one to the ring.
        if (human ? isBack(last.stage) && chosen !== "review" : isBack(...data.links[index].map((node) => nodes[node].stage))) mix.lerp(colors.plate, BACK);
        tubes.paint(index);
        const way = (time - start) / TRAVEL;
        const travels = !resting && way > 0 && way < 1;
        curve.getPoint(travels ? ease.inOut(way) : 0, point);
        point.y = Math.max(0.3, point.y);
        sparks.setMatrixAt(index, matrix.compose(point, upright, size.setScalar(!travels ? 0 : main ? 1.25 : 0.8)));
      });
      touch(sparks, ...meshes.map(({ mesh }) => mesh));
      const lit = resting ? 1 : ease.clamp((time - (depth[data.end] + 1) * STEP - TRAVEL) / 0.8);
      materials.human.emissiveIntensity = palette.humanEmit * (0.25 + 0.75 * lit);
      materials.human.color.copy(colors.human);
      if (isBack() && chosen !== "review") {
        materials.human.emissiveIntensity *= 0.4;
        materials.human.color.lerp(colors.plate, 0.4);
      }
    },
    -0.2,
  );

  function paintPlates() {
    for (const { name, plate, edge } of plates) {
      plate.color.copy(materials.plate.color);
      edge.color.copy(materials.edge.color);
      if (chosen === name) {
        plate.color.lerp(colors.itemHi, FORWARD);
        edge.color.lerp(colors.itemHi, 0.7);
      } else if (chosen !== null) edge.color.lerp(colors.plate, BACK);
    }
  }

  const outline: Point[] = plates.flatMap(({ x0, x1, z0, z1 }) => [x0, x1].flatMap((x) => [z0, z1].flatMap((z): Point[] => [[x, 0.6, z], [x, -PLATE, z]])));
  const anchors: Record<string, Point> = {};
  for (const { name, x0, z1 } of plates) anchors[name] = [x0 + 0.62, 0.01, z1 - LIP * 0.56];
  const parts = plates.map(({ name, x0, x1, z0, z1 }): { name: string; corners: Point[] } => ({ name, corners: [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]] }));
  if (review) {
    outline.push([review.x + 1.7, 0, review.z], [review.x, 2.5, review.z], [review.x, -PLATE, review.z + 1.7]);
    anchors.review = [review.x, 2.45, review.z];
    parts.push({ name: "review", corners: [[review.x - 1.7, 0.6, review.z - 1.7], [review.x + 1.7, 0.6, review.z - 1.7], [review.x + 1.7, 0, review.z + 1.7], [review.x - 1.7, 0, review.z + 1.7]] });
  }

  return {
    scene,
    outline,
    anchors,
    camera: { az: 20, el: 37, fov: 12 },
    pad: (space) => (space < NARROW ? { l: 6, r: 6, t: 26, b: 20 } : { l: 14, r: 14, t: 34, b: 30 }),
    shadow: light.shadow,
    run,
    setPalette(next) {
      palette = next;
      materials.apply(next);
      light.apply(next);
      ground.apply(next);
      sparkMaterial.color.set(next.dark ? "#d8fff5" : next.pass);
      paintPlates();
      run.redraw();
    },
    parts,
    highlight(part) {
      chosen = part;
      paintPlates();
      run.redraw();
    },
  };
}
