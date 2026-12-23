import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Scene, Vector3, type BufferAttribute } from "three";

// What the models reflect: a white room with a lamp, six windows of light and a few boxes. The measures
// are those of RoomEnvironment, the room that comes with three.js. That one is lit while it is drawn,
// which costs three large shaders. Here the light is worked out once per corner, so the whole room is
// one mesh with one small shader, and the page is busy for a fraction of the time.

type Measures = [x: number, y: number, z: number, width: number, height: number, depth: number];

const FLOOR = -3.5;
const LAMP = new Vector3(0.418, 16.199, 0.3);
const LAMP_LIGHT = 900;
/** The lamp fades to nothing at this distance. */
const LAMP_REACH = 28;

const WALLS: Measures = [-0.757, 13.219, 0.717, 31.713, 28.305, 28.591];

const BOXES: [measures: Measures, turn: number][] = [
  [[-10.906, 2.009, 1.846, 2.328, 7.905, 4.651], -0.195],
  [[-5.607, -0.754, -0.758, 1.97, 1.534, 3.955], 0.994],
  [[6.167, 0.857, 7.803, 3.927, 6.285, 3.687], 0.561],
  [[-2.017, 0.018, 6.124, 2.002, 4.566, 2.064], 0.333],
  [[2.291, -0.756, -2.621, 1.546, 1.552, 1.496], -0.286],
  [[-2.193, -0.369, -5.547, 3.875, 3.487, 2.986], 0.516],
];

const WINDOWS: [measures: Measures, light: number][] = [
  [[-16.116, 14.37, 8.208, 0.1, 2.428, 2.739], 50],
  [[-16.109, 18.021, -8.207, 0.1, 2.425, 2.751], 50],
  [[14.904, 12.198, -1.832, 0.15, 4.265, 6.331], 17],
  [[-0.462, 8.89, 14.52, 4.38, 5.441, 0.088], 43],
  [[3.235, 11.486, -12.541, 2.5, 2, 0.1], 20],
  [[0, 20, 0, 1, 0.1, 1], 100],
];

/** The lamp's light on a white surface, by the formula three.js uses for a point light. */
function lampLight(point: Vector3, normal: Vector3): number {
  const toLamp = LAMP.clone().sub(point);
  const distance = toLamp.length();
  const fade = Math.max(0, 1 - (distance / LAMP_REACH) ** 4) ** 2 / distance ** 2;
  return (LAMP_LIGHT / Math.PI) * fade * Math.max(0, toLamp.normalize().dot(normal));
}

export function createRoom(): { scene: Scene; dispose(): void } {
  const position: number[] = [];
  const color: number[] = [];
  const index: number[] = [];

  /** `side` is -1 for the walls, which are seen from the inside. */
  const add = ([x, y, z, width, height, depth]: Measures, steps: number, { turn = 0, side = 1, light }: { turn?: number; side?: number; light?: number }) => {
    const box = new BoxGeometry(width, height, depth, steps, steps, steps).rotateY(turn).translate(x, y, z);
    const points = box.getAttribute("position") as BufferAttribute;
    const normals = box.getAttribute("normal") as BufferAttribute;
    const first = position.length / 3;
    const point = new Vector3();
    const normal = new Vector3();
    for (let i = 0; i < points.count; i++) {
      point.fromBufferAttribute(points, i);
      normal.fromBufferAttribute(normals, i).multiplyScalar(side);
      const value = light ?? lampLight(point, normal);
      position.push(point.x, point.y, point.z);
      color.push(value, value, value);
    }
    const corners = Array.from(box.index?.array ?? [], (corner) => corner + first);
    index.push(...(side < 0 ? corners.reverse() : corners));
  };

  add(WALLS, 12, { side: -1 });
  for (const [measures, turn] of BOXES) add(measures, 3, { turn });
  for (const [measures, light] of WINDOWS) add(measures, 1, { light });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  const material = new MeshBasicMaterial({ vertexColors: true });
  const scene = new Scene();
  scene.position.y = FLOOR;
  scene.add(new Mesh(geometry, material));
  return {
    scene,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
