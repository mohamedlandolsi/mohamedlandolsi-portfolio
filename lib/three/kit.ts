import {
  AdditiveBlending,
  Box3,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  Vector2,
  Vector3,
  type InstancedMesh,
  type Material,
  type Object3D,
} from "three";
import type { Palette, Point } from "./types";

// The parts every model is made of: the same plates, light, materials and ground. A new model that
// uses only these looks like the others by itself.

/** Size of the picture being drawn, in device pixels. The ground reads it to fade at the edges. */
export const frame = { value: new Vector2(1, 1) };

interface SlabOptions {
  /** Width, depth and corner radius of a rounded hole. */
  hole?: [width: number, depth: number, radius: number];
  bevel?: number;
}

/**
 * A slab that lies flat: bottom at y 0, top at y `height`, rounded corners, a small bevel. It is
 * built from rings of points, so a plate costs a few hundred vertices and no triangulation.
 */
export function slab(width: number, depth: number, height: number, radius: number, { hole, bevel = 0.07 }: SlabOptions = {}): BufferGeometry {
  const STEPS = 6;
  const N = 4 * (STEPS + 1);
  const k = bevel * 0.293;
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];

  type RingPoint = [x: number, z: number, nx: number, nz: number];
  const ring = (w: number, d: number, r: number): RingPoint[] => {
    const q = Math.max(0.001, Math.min(r, w / 2, d / 2));
    const points: RingPoint[] = [];
    const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    corners.forEach(([sx, sz], corner) => {
      for (let i = 0; i <= STEPS; i++) {
        const t = ((corner + i / STEPS) * Math.PI) / 2;
        const x = Math.cos(t);
        const z = Math.sin(t);
        points.push([sx * (w / 2 - q) + x * q, sz * (d / 2 - q) + z * q, x, z]);
      }
    });
    return points;
  };
  const put = (points: RingPoint[], y: number, side: number, up: number): number => {
    const at = position.length / 3;
    for (const [x, z, nx, nz] of points) {
      position.push(x, y, z);
      normal.push(nx * side, up, nz * side);
    }
    return at;
  };
  const quads = (p: number, q: number) => {
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      index.push(p + i, q + i, q + j, p + i, q + j, p + j);
    }
  };
  const wall = (path: [offset: number, y: number][], at: (offset: number) => RingPoint[]) => {
    for (let i = 0; i < path.length - 1; i++) {
      const [u0, y0] = path[i];
      const [u1, y1] = path[i + 1];
      const l = Math.hypot(u1 - u0, y1 - y0) || 1;
      quads(put(at(u0), y0, (y1 - y0) / l, (u0 - u1) / l), put(at(u1), y1, (y1 - y0) / l, (u0 - u1) / l));
    }
  };

  const outer = (u: number) => ring(width + u * 2, depth + u * 2, radius + u);
  const inner = (u: number) => (hole ? ring(hole[0] + u * 2, hole[1] + u * 2, hole[2] + u) : []);
  wall([[-bevel, 0], [-k, k], [0, bevel], [0, height - bevel], [-k, height - k], [-bevel, height]], outer);
  if (hole) wall([[bevel, height], [k, height - k], [0, height - bevel], [0, bevel], [k, k], [bevel, 0]], inner);

  for (const up of [1, -1]) {
    const y = up > 0 ? height : 0;
    const rim = put(outer(-bevel), y, 0, up);
    if (hole) {
      const mid = put(inner(bevel), y, 0, up);
      if (up > 0) quads(rim, mid);
      else quads(mid, rim);
    } else {
      const centre = put([[0, 0, 0, 0]], y, 0, up);
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        if (up > 0) index.push(centre, rim + j, rim + i);
        else index.push(centre, rim + i, rim + j);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normal, 3));
  geometry.setIndex(index);
  return geometry;
}

/** A round solid from its outline, listed from the top centre down the side. */
export function turned(outline: [radius: number, y: number][], segments = 32): LatheGeometry {
  return new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)).reverse(), segments);
}

const COLORS = ["plate", "edge", "line", "item", "itemDim", "itemHi", "itemAlt", "ink", "pass", "human"] as const;

export interface Materials {
  plate: MeshStandardMaterial;
  edge: MeshStandardMaterial;
  item: MeshStandardMaterial;
  pass: MeshStandardMaterial;
  human: MeshStandardMaterial;
  /** The colors of the palette, read once per palette instead of once per cube and frame. */
  colors: Record<(typeof COLORS)[number], Color>;
  apply(palette: Palette): void;
}

export function createMaterials(): Materials {
  const plate = new MeshStandardMaterial({ roughness: 0.52, metalness: 0.18 });
  const edge = new MeshStandardMaterial({ roughness: 0.45, metalness: 0.2 });
  // White, so instance colors come through as they are.
  const item = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.48, metalness: 0.04 });
  const pass = new MeshStandardMaterial({ roughness: 0.35, metalness: 0.02 });
  const human = new MeshStandardMaterial({ roughness: 0.4, metalness: 0.02 });
  const colors = Object.fromEntries(COLORS.map((name) => [name, new Color()])) as Materials["colors"];
  return {
    plate,
    edge,
    item,
    pass,
    human,
    colors,
    apply(p) {
      for (const name of COLORS) colors[name].set(p[name]);
      plate.color.copy(colors.plate);
      edge.color.copy(colors.edge);
      pass.color.copy(colors.pass);
      pass.emissive.copy(colors.pass);
      pass.emissiveIntensity = p.passEmit;
      human.color.copy(colors.human);
      human.emissive.copy(colors.human);
      human.emissiveIntensity = p.humanEmit;
    },
  };
}

/** A plate with its lit edge. The top lies at y 0 of the group it is added to. */
export function addPlate(
  parent: Object3D,
  { x = 0, y = 0, z = 0, width, depth, height, radius }: { x?: number; y?: number; z?: number; width: number; depth: number; height: number; radius: number },
  plate: Material,
  edge: Material,
): void {
  const mesh = new Mesh(slab(width, depth, height, radius), plate);
  mesh.position.set(x, y - height, z);
  mesh.receiveShadow = mesh.castShadow = true;
  const line = new Mesh(slab(width + 0.02, depth + 0.02, 0.07, radius + 0.01, { hole: [width - 0.12, depth - 0.12, radius - 0.04], bevel: 0.015 }), edge);
  line.position.set(x, y - 0.045, z);
  parent.add(mesh, line);
}

function softDot(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const fill = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    fill.addColorStop(0, "rgba(255,255,255,1)");
    fill.addColorStop(0.25, "rgba(255,255,255,0.45)");
    fill.addColorStop(0.6, "rgba(255,255,255,0.1)");
    fill.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = fill;
    context.fillRect(0, 0, 128, 128);
  }
  return new CanvasTexture(canvas);
}

/** A soft light that lies in the amber ring. Only the sieve has one: it is the one thing that glows. */
export function createGlow(size: number) {
  const material = new MeshBasicMaterial({ map: softDot(), transparent: true, depthWrite: false });
  const mesh = new Mesh(new PlaneGeometry(size, size), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 2;
  return {
    mesh,
    setOpacity(opacity: number) {
      material.opacity = opacity;
    },
    apply(p: Palette) {
      material.color.set(p.human);
      material.blending = p.additive ? AdditiveBlending : NormalBlending;
      material.needsUpdate = true;
    },
  };
}

/** Key light from the upper left of the screen, a cool rim from behind, soft fill. */
export function addLight(scene: Scene, bounds: Box3, { from, softness = 5 }: { from: Point; softness?: number }) {
  const centre = bounds.getCenter(new Vector3());
  const r = bounds.getSize(new Vector3()).length() / 2;
  const fill = new HemisphereLight();
  const key = new DirectionalLight();
  key.position.set(...from).normalize().multiplyScalar(r * 2.4).add(centre);
  key.target.position.copy(centre);
  key.castShadow = true;
  const { shadow } = key;
  shadow.mapSize.set(2048, 2048);
  shadow.camera.left = shadow.camera.bottom = -r * 1.02;
  shadow.camera.right = shadow.camera.top = r * 1.02;
  shadow.camera.near = r * 0.6;
  shadow.camera.far = r * 4.4;
  shadow.camera.updateProjectionMatrix();
  shadow.bias = -0.0004;
  shadow.normalBias = 0.03;
  shadow.radius = softness;
  const rim = new DirectionalLight();
  rim.position.set(0.7, 0.5, -1).normalize().multiplyScalar(r * 2).add(centre);
  rim.target.position.copy(centre);
  scene.add(fill, key, key.target, rim, rim.target);
  return {
    shadow,
    apply(p: Palette) {
      fill.color.set(p.sky);
      fill.groundColor.set(p.ground);
      fill.intensity = p.hemi;
      key.color.set(p.key);
      key.intensity = p.keyI;
      shadow.intensity = p.dark ? 0.85 : 0.6;
      rim.color.set(p.rim);
      rim.intensity = p.rimI;
      scene.environmentIntensity = p.env;
    },
  };
}

/**
 * Catches a soft shadow, so a model stands in space instead of on nothing. The shadow fades within
 * `reach` of the footprint (as a share of its longer side) and before the edge of the picture.
 */
export function addGround(scene: Scene, y: number, bounds: Box3, reach: number) {
  const centre = bounds.getCenter(new Vector3());
  const size = bounds.getSize(new Vector3());
  const side = Math.max(size.x, size.z) * 4;
  const material = new ShadowMaterial({ transparent: true });
  const foot = { value: [centre.x, centre.z, size.x / 2, size.z / 2] };
  const far = { value: Math.max(size.x, size.z) * reach };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFrame = frame;
    shader.uniforms.uFoot = foot;
    shader.uniforms.uFar = far;
    shader.vertexShader = `varying vec2 vGround;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nvGround = (modelMatrix * vec4(position, 1.0)).xz;",
    )}`;
    shader.fragmentShader = `varying vec2 vGround;\nuniform vec2 uFrame;\nuniform vec4 uFoot;\nuniform float uFar;\n${shader.fragmentShader.replace(
      "#include <tonemapping_fragment>",
      `vec2 q = gl_FragCoord.xy / uFrame;
      gl_FragColor.a *= 1.0 - smoothstep(0.0, 1.0, length(max(abs(vGround - uFoot.xy) - uFoot.zw, 0.0)) / uFar);
      gl_FragColor.a *= smoothstep(0.0, 0.08, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)));
      #include <tonemapping_fragment>`,
    )}`;
  };
  const ground = new Mesh(new PlaneGeometry(side, side), material);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(centre.x, y, centre.z);
  ground.receiveShadow = true;
  scene.add(ground);
  return {
    apply(p: Palette) {
      material.opacity = p.shadow;
    },
  };
}

/** Shadows on, and never dropped from the picture because of a bounding sphere that no longer fits. */
export function addInstances(scene: Scene, ...meshes: InstancedMesh[]): void {
  for (const mesh of meshes) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
}

/** Sends changed instance positions and colors to the graphics card. */
export function touch(...meshes: InstancedMesh[]): void {
  for (const mesh of meshes) {
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
}

/** Frees everything a scene put on the graphics card. Shared textures are left to their owner. */
export function disposeScene(scene: Scene): void {
  scene.traverse((object) => {
    const { geometry, material } = object as Partial<Mesh>;
    geometry?.dispose();
    for (const one of material ? [material].flat() : []) {
      (one as MeshBasicMaterial).map?.dispose();
      one.dispose();
    }
    if ("isInstancedMesh" in object) (object as InstancedMesh).dispose();
  });
}

/** One color to calculate with, instead of a new one per cube and frame. */
export const mix = new Color();
