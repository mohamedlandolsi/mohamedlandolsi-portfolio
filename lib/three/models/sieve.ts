import { Box3, Euler, InstancedMesh, Matrix4, Mesh, Quaternion, Scene, TorusGeometry, Vector3, type BufferGeometry, type Material } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { addInstances, addLight, createGlow, createMaterials, mix, slab, touch } from "../kit";
import { NARROW } from "../layout";
import { createRun, ease, seeded, shuffled } from "../run";
import type { Model, Palette, Point, SieveData } from "../types";

// One run of the GTM Engine as gates, one under the other, in the order the engine applies its rules.
// One cube is one company. A cube that fails a rule settles on the plate of that rule. The cubes that
// pass every rule reach the last plate, above the amber ring: my review.

/** Places along one side of a gate, and along one side of the hole in its middle. */
const SIDE = 17;
const HOLE = 5;
const CUBE = 0.8;
const PLATE = 0.5;
/** Distance between two gates. */
const STEP = 8.2;
/** Where the cubes start. It is inside the picture, so its top edge never cuts one in half. */
const TOP = 6.2;
/** Units a cube falls in a second, and the seconds it takes from the gate to its place. */
const SPEED = 27;
const SETTLE = 0.5;
const AZIMUTH = 38;

interface Cube {
  /** The gate it stops at. The number of gates when it passes all of them. */
  gate: number;
  /** Its place on the plate, and the height of its middle there. */
  x: number;
  z: number;
  rest: number;
  /** Where it falls through the holes, and how it is turned when it starts. */
  fallX: number;
  fallZ: number;
  turnX: number;
  turnY: number;
  /** Seconds until it starts, and seconds it falls. */
  start: number;
  fall: number;
  tone: number;
}

/** The places of a gate, ring by ring around the hole and front corner first, so an amount stays readable. */
function gatePlaces(count: number): [x: number, z: number][] {
  const middle = (SIDE - 1) / 2;
  const front = (AZIMUTH * Math.PI) / 180;
  const places: { x: number; z: number; ring: number; angle: number }[] = [];
  for (let x = -middle; x <= middle; x++) {
    for (let z = -middle; z <= middle; z++) {
      const ring = Math.max(Math.abs(x), Math.abs(z));
      if (ring <= (HOLE - 1) / 2) continue;
      const angle = Math.abs(Math.atan2(x, z) - front);
      places.push({ x, z, ring, angle: Math.min(angle, Math.PI * 2 - angle) });
    }
  }
  if (count > places.length) throw new Error(`A gate of the sieve holds ${places.length} cubes, not ${count}`);
  return places
    .sort((a, b) => a.ring - b.ring || a.angle - b.angle)
    .slice(0, count)
    .map(({ x, z }) => [x, z]);
}

/** The places on the last plate: a square of five by five that loses its left and right corner first. */
function lastPlaces(count: number): [x: number, z: number][] {
  const places: [number, number][] = [];
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) places.push([x, z]);
  if (count > places.length) throw new Error(`The last plate of the sieve holds ${places.length} cubes, not ${count}`);
  return places
    .sort((a, b) => Math.hypot(...a) - Math.hypot(...b) || Math.abs(a[0] - a[1]) - Math.abs(b[0] - b[1]))
    .slice(0, count)
    .map(([x, z]) => [x * 1.12, z * 1.12]);
}

export function createSieve({ levels, passed }: SieveData): Model {
  const scene = new Scene();
  const materials = createMaterials();
  const { colors } = materials;
  const random = seeded(20261008);
  const gateY = (gate: number) => -gate * STEP;
  const lastY = gateY(levels.length) - 2.1;
  const ringY = lastY - 6.2;

  const add = (geometry: BufferGeometry, material: Material, y: number) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.y = y;
    // Plates catch shadows but cast none: each gate would darken the ones under it.
    mesh.receiveShadow = material === materials.plate;
    scene.add(mesh);
  };
  const width = SIDE + 1;
  const plate = slab(width, width, PLATE, 1.3, { hole: [HOLE + 0.8, HOLE + 0.8, 0.8] });
  const rim = slab(HOLE + 1.15, HOLE + 1.15, PLATE + 0.16, 0.95, { hole: [HOLE + 0.5, HOLE + 0.5, 0.7], bevel: 0.05 });
  const edge = slab(width + 0.02, width + 0.02, 0.1, 1.31, { hole: [width - 0.2, width - 0.2, 1.2], bevel: 0.02 });
  const rims = levels.map((_, gate) => {
    const material = materials.pass.clone();
    add(plate, materials.plate, gateY(gate) - PLATE);
    add(rim, material, gateY(gate) - PLATE - 0.02);
    add(edge, materials.edge, gateY(gate) - 0.06);
    return material;
  });
  add(slab(8, 8, PLATE, 1.1), materials.plate, lastY - PLATE);
  add(slab(8.02, 8.02, 0.1, 1.11, { hole: [7.8, 7.8, 1], bevel: 0.02 }), materials.edge, lastY - 0.06);

  const ring = new Mesh(new TorusGeometry(4.7, 0.2, 14, 96), materials.human);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = ringY;
  const glow = createGlow(17);
  glow.mesh.position.y = ringY;
  scene.add(ring, glow.mesh);

  const places = [...levels.map(({ count }) => gatePlaces(count)), lastPlaces(passed)].flatMap((own, gate) => own.map(([x, z]) => ({ gate, x, z })));
  const ranks = shuffled(places.length, random);
  const cubes = places.map((place, index): Cube => {
    const rest = (place.gate < levels.length ? gateY(place.gate) : lastY) + CUBE / 2 + 0.01;
    return {
      ...place,
      rest,
      fallX: (random() - 0.5) * (HOLE - 1.6),
      fallZ: (random() - 0.5) * (HOLE - 1.6),
      turnX: random() * 6,
      turnY: random() * 6,
      start: 0.15 + (ranks[index] / places.length) * 3.3 + random() * 0.12,
      fall: (TOP - rest - 0.9) / SPEED,
      tone: 0.93 + random() * 0.14,
    };
  });
  const stopped = cubes.filter((cube) => cube.gate < levels.length);
  const through = cubes.filter((cube) => cube.gate === levels.length);
  const box = new RoundedBoxGeometry(CUBE, CUBE, CUBE, 2, 0.09);
  const stoppedMesh = new InstancedMesh(box, materials.item, stopped.length);
  const throughMesh = new InstancedMesh(box, materials.pass, through.length);
  addInstances(scene, stoppedMesh, throughMesh);

  // The light comes from so low that the shadows of a gate fall beside the gate under it.
  const half = width / 2;
  const light = addLight(scene, new Box3(new Vector3(-half, ringY - 0.3, -half), new Vector3(half, 1.2, half)), { from: [-1.05, 0.57, 0.95], softness: 4 });

  // The gates are wide and the bottom is narrow, so the corners of a box around both would waste space.
  const outline: Point[] = [
    [4.9, ringY - 0.2, 1],
    [-3.4, ringY - 0.2, 3.4],
  ];
  for (const x of [-half, half]) for (const z of [-half, half]) for (const y of [1.1, gateY(levels.length - 1) - PLATE]) outline.push([x, y, z]);

  const angle = (AZIMUTH * Math.PI) / 180;
  const anchors: Record<string, Point> = {
    // The far corner of the first plate is the highest point, so the label of the way in stands on top.
    input: [0.6 - half, 0, 0.6 - half],
    passed: [3.7, lastY, -3.7],
    review: [4.7 * Math.cos(angle), ringY, -4.7 * Math.sin(angle)],
  };
  levels.forEach(({ key }, gate) => {
    anchors[key] = [half - 0.4, gateY(gate), 0.4 - half];
  });

  const matrix = new Matrix4();
  const position = new Vector3();
  const rotation = new Quaternion();
  const euler = new Euler();
  const scale = new Vector3();
  /** Sets the place of a cube at a time. Returns how far it has settled, from 0 to 1. */
  const pose = (cube: Cube, time: number): number => {
    const age = time - cube.start;
    scale.setScalar(age <= 0 ? 0.0001 : ease.out(ease.clamp(age / 0.2)));
    if (age < cube.fall) {
      const fallen = Math.max(0, age);
      position.set(cube.fallX, TOP - SPEED * fallen, cube.fallZ);
      rotation.setFromEuler(euler.set(cube.turnX + fallen * 3, cube.turnY + fallen * 2, 0));
      return 0;
    }
    const part = ease.clamp((age - cube.fall) / SETTLE);
    const settled = ease.out(part);
    const left = 1 - settled;
    position.set(cube.x * settled + cube.fallX * left, cube.rest + 0.9 * left + Math.sin(Math.PI * part) * 0.9, cube.z * settled + cube.fallZ * left);
    rotation.setFromEuler(euler.set((cube.turnX + cube.fall * 3) * left * left, (cube.turnY + cube.fall * 2) * left * left, 0));
    return settled;
  };

  let palette: Palette;
  let focus: string | null = null;
  const length = Math.max(...cubes.map((cube) => cube.start + cube.fall + SETTLE)) + 0.7;
  const run = createRun(
    length,
    (time) => {
      stopped.forEach((cube, index) => {
        const settled = pose(cube, time);
        stoppedMesh.setMatrixAt(index, matrix.compose(position, rotation, scale));
        const own = levels[cube.gate].key === focus;
        mix.copy(colors.itemHi).lerp(!focus ? colors.item : own ? colors.itemHi : colors.itemDim, settled);
        stoppedMesh.setColorAt(index, mix.multiplyScalar(cube.tone));
      });
      through.forEach((cube, index) => {
        pose(cube, time);
        throughMesh.setMatrixAt(index, matrix.compose(position, rotation, scale));
      });
      touch(stoppedMesh, throughMesh);
      // The ring lights up when the last cubes have arrived.
      const lit = ease.clamp((time - length + 1.6) / 1.2);
      glow.setOpacity(palette.glow * (0.12 + 0.5 * lit));
      materials.human.emissiveIntensity = palette.humanEmit * (0.25 + 0.75 * lit);
    },
    -0.45,
  );

  const dress = () => {
    rims.forEach((material, gate) => {
      material.color.copy(colors.pass).multiplyScalar(palette.dark ? 0.62 : 1);
      material.emissive.copy(colors.pass);
      material.emissiveIntensity = palette.passEmit * (focus && focus !== levels[gate].key ? 0.35 : 0.9);
    });
    run.redraw();
  };

  return {
    scene,
    outline,
    anchors,
    camera: { az: AZIMUTH, el: 27, fov: 15 },
    pad: (space) => (space < NARROW ? { l: 0, r: 8, t: 10, b: 14 } : { l: 6, r: 20, t: 14, b: 18 }),
    shadow: light.shadow,
    run,
    setPalette(next) {
      palette = next;
      materials.apply(next);
      light.apply(next);
      glow.apply(next);
      dress();
    },
    highlight(part) {
      focus = levels.some(({ key }) => key === part) ? part : null;
      dress();
    },
  };
}
