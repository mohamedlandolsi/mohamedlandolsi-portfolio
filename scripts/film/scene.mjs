// Builds a model of the site in Node, from the same code and the same data as the pages, and writes down
// its triangles. Every part gets a role, so that a look (looks.mjs) can give it a material:
//
//   plate, edge, rim    what the objects stand on
//   item                an object without a color: a rejected company, a node, a card. `tone` is its brightness
//   passed, lit         an object that passed a check
//   path, humanPath     the main path of a workflow, and its way to my review
//   human               my review
//   wire                every other line

import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const isFile = (file) => existsSync(file) && statSync(file).isFile();

// Node runs the TypeScript of the site as it is. It only has to learn how the site writes its imports.
registerHooks({
  resolve(name, context, next) {
    let file;
    if (name.startsWith("@/")) file = path.join(root, name.slice(2));
    else if (name.startsWith(".") && context.parentURL?.startsWith("file:") && !context.parentURL.includes("node_modules")) {
      file = path.resolve(path.dirname(fileURLToPath(context.parentURL)), name);
    }
    const found = file && [file, `${file}.ts`, `${file}/index.ts`].find(isFile);
    if (!found) return next(name, context);
    const json = found.endsWith(".json");
    return { url: pathToFileURL(found).href, format: json ? "json" : undefined, importAttributes: json ? { type: "json" } : {}, shortCircuit: true };
  },
});
// The glow of the live models is painted on a canvas. It has no part in a rendered picture.
globalThis.document = { createElement: () => ({ getContext: () => null }), createElementNS: () => ({ getContext: () => null }) };

const { Color, Matrix4 } = await import("three");
const { getFigure } = await import("@/components/Model/figures");
const builders = {
  sieve: (await import("@/lib/three/models/sieve")).createSieve,
  radar: (await import("@/lib/three/models/radar")).createRadar,
  stack: (await import("@/lib/three/models/stack")).createStack,
  cards: (await import("@/lib/three/models/cards")).createCards,
  pins: (await import("@/lib/three/models/pins")).createPins,
  city: (await import("@/lib/three/models/city")).createCity,
};

/** Tells the parts apart. Nobody sees these colors, but the brightness of an item becomes its tone. */
const MARKERS = {
  dark: true,
  plate: "#2a3346",
  edge: "#66779a",
  line: "#5f739c",
  item: "#8390a8",
  itemDim: "#4a5569",
  itemHi: "#e2e8f4",
  itemAlt: "#a3b0c8",
  pass: "#52d3b6",
  passEmit: 0.2,
  human: "#ffb300",
  humanEmit: 0.75,
  sky: "#ffffff",
  ground: "#000000",
  hemi: 1,
  key: "#ffffff",
  keyI: 1,
  rim: "#ffffff",
  rimI: 1,
  env: 1,
  shadow: 1,
  glow: 1,
  additive: true,
};
const markers = Object.fromEntries(["plate", "edge", "pass", "human"].map((name) => [name, new Color(MARKERS[name])]));
const same = (color, marker) => ["r", "g", "b"].every((channel) => Math.abs(color[channel] - marker[channel]) < 0.004);
/** An item on the main path is a mix of its own color and the green. The stores start out bluish, so blue may be a little stronger. */
const isGreen = (red, green, blue) => green > red * 1.35 && green > blue * 0.9;

/** The role of a mesh, or none for what a rendered picture leaves out: shadows, glows, the sparks on the lines. */
function roleOf({ material, isInstancedMesh }) {
  const plain = material.type === "MeshBasicMaterial";
  if (material.type === "ShadowMaterial" || material.map) return null;
  if (material.emissive && same(material.emissive, markers.human)) return "human";
  if (material.emissive && same(material.emissive, markers.pass)) return same(material.color, markers.pass) ? "passed" : "rim";
  if (isInstancedMesh) return plain ? null : "item";
  if (material.vertexColors) return "links";
  if (same(material.color, markers.plate)) return "plate";
  if (same(material.color, markers.edge)) return "edge";
  return plain ? "wire" : "item";
}

/** The lines of a workflow are one shape in three colors. Each color becomes a part of its own. */
function splitLinks({ index, ...shape }, colors) {
  const parts = { path: [], humanPath: [], wire: [] };
  for (let at = 0; at < index.length; at += 3) {
    const [red, green, blue] = colors.slice(index[at] * 3, index[at] * 3 + 3);
    const role = red > blue * 1.6 ? "humanPath" : green > red * 1.8 ? "path" : "wire";
    parts[role].push(index[at], index[at + 1], index[at + 2]);
  }
  return Object.entries(parts)
    .filter(([, own]) => own.length > 0)
    .map(([role, own]) => ({ role, shape: { ...shape, index: own } }));
}

function readShape(geometry) {
  if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();
  const positions = geometry.getAttribute("position");
  return {
    positions: Array.from(positions.array, (value) => Number(value.toFixed(5))),
    normals: Array.from(geometry.getAttribute("normal").array, (value) => Number(value.toFixed(4))),
    index: geometry.index ? Array.from(geometry.index.array) : Array.from({ length: positions.count }, (_, at) => at),
  };
}

/** A model at rest: its shapes, and its parts with the shape, the role, the tone and the place of each. */
export function buildScene(name) {
  const { spec } = getFigure(name);
  const model = builders[spec.kind](spec.data);
  model.setPalette(MARKERS);
  model.run.finish();
  model.scene.updateMatrixWorld(true);

  const shapes = [];
  const known = new Map();
  const parts = [];
  model.scene.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.visible) return;
    const role = roleOf(mesh);
    if (!role) return;
    if (!known.has(mesh.geometry)) {
      const shape = readShape(mesh.geometry);
      const own = role === "links" ? splitLinks(shape, mesh.geometry.getAttribute("color").array) : [{ role, shape }];
      known.set(mesh.geometry, own.map((part) => ({ role: part.role, shape: shapes.push(part.shape) - 1 })));
    }
    const put = (matrix, { r, g, b }) => {
      for (const own of known.get(mesh.geometry)) {
        const part = role === "links" ? own.role : role === "item" && mesh.isInstancedMesh && isGreen(r, g, b) ? "lit" : role;
        parts.push({ shape: own.shape, role: part, tone: (r + g + b) / 3, matrix: matrix.elements.map((value) => Number(value.toFixed(5))) });
      }
    };
    if (!mesh.isInstancedMesh) {
      put(mesh.matrixWorld, mesh.material.color);
      return;
    }
    const matrix = new Matrix4();
    const color = new Color();
    for (let at = 0; at < mesh.count; at++) {
      mesh.getMatrixAt(at, matrix);
      matrix.premultiply(mesh.matrixWorld);
      if (mesh.instanceColor) mesh.getColorAt(at, color);
      else color.copy(mesh.material.color);
      put(matrix, color);
    }
  });
  return { name, data: spec.data, outline: model.outline, anchors: model.anchors, shapes, parts };
}
