// A path tracer on the graphics card (WebGPU). It gets the shapes of a model once and a scene for every picture
// (shots.mjs), follows the light (trace.wgsl), takes out the noise (denoise.wgsl) and develops the picture
// (grade.wgsl). The numbers it writes for a shader stand in the order of the struct there.

import { cross, dot, length, normalize, scale, subtract } from "../vector.mjs";
import { buildTree } from "./tree.mjs";

const { COPY_DST, COPY_SRC, MAP_READ, STORAGE, UNIFORM } = GPUBufferUsage;
/** Milliseconds of work the card gets at once. The computer stays usable while it renders. */
const PIECE = 60;
/** Steps of the denoiser after the first one. */
const DENOISE_STEPS = 4;
/** Spread of the three soft copies for the glow, in pixels of a copy of a picture 1080 pixels high. */
const GLOW = [2.4, 9, 31];

const brightness = ([red, green, blue]) => 0.2126 * red + 0.7152 * green + 0.0722 * blue;
const transform = (matrix, [x, y, z]) => [0, 1, 2].map((row) => matrix[row] * x + matrix[4 + row] * y + matrix[8 + row] * z + matrix[12 + row]);

/** Three rows that bring a point of the world into the space of a shape. `matrix` is 4 by 4, column by column. */
function inverse(matrix) {
  const [x, y, z, place] = [0, 4, 8, 12].map((at) => matrix.slice(at, at + 3));
  const size = 1 / dot(x, cross(y, z));
  return [cross(y, z), cross(z, x), cross(x, y)].flatMap((row) => {
    const scaled = scale(row, size);
    return [...scaled, -dot(scaled, place)];
  });
}

export class Tracer {
  static async create() {
    const adapter = await navigator.gpu?.requestAdapter({ powerPreference: "high-performance" });
    if (!adapter) throw new Error("This browser has no WebGPU, or the computer has no graphics card for it");
    const large = 512 * 1024 * 1024;
    const device = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: large, maxBufferSize: large, maxStorageBuffersPerShaderStage: 9 } });
    device.onuncapturederror = ({ error }) => console.error(error.message);
    const load = async (file) => {
      const shader = device.createShaderModule({ code: await (await fetch(new URL(file, import.meta.url))).text() });
      for (const { type, lineNum, message } of (await shader.getCompilationInfo()).messages) console.error(`${file}:${lineNum} ${type}: ${message}`);
      return shader;
    };
    const pipeline = (module, entryPoint, layout = "auto") => device.createComputePipelineAsync({ layout, compute: { module, entryPoint } });

    const tracer = new Tracer();
    tracer.device = device;
    tracer.tracing = await pipeline(await load("trace.wgsl"), "main");
    tracer.denoising = await pipeline(await load("denoise.wgsl"), "main");
    // The three steps of the grade share one layout, because none of them uses every buffer.
    const types = ["uniform", "read-only-storage", "storage", "storage", "uniform"];
    tracer.gradeLayout = device.createBindGroupLayout({ entries: types.map((type, binding) => ({ binding, visibility: GPUShaderStage.COMPUTE, buffer: { type } })) });
    const layout = device.createPipelineLayout({ bindGroupLayouts: [tracer.gradeLayout] });
    const grade = await load("grade.wgsl");
    tracer.grading = Object.fromEntries(await Promise.all(["shrink", "blur", "develop"].map(async (step) => [step, await pipeline(grade, step, layout)])));
    return tracer;
  }

  /** Puts numbers on the graphics card, in the buffer of this name. */
  upload(name, data, usage = STORAGE) {
    const size = Math.max(256, data.byteLength);
    if (!this[name] || this[name].size < size) {
      this[name]?.destroy();
      this[name] = this.device.createBuffer({ size: Math.ceil(size / 256) * 256, usage: usage | COPY_DST });
      this.sceneGroup = null;
    }
    this.device.queue.writeBuffer(this[name], 0, data);
  }

  /** The shapes of a model, each with a tree of its triangles. */
  setShapes(shapes) {
    this.shapes = shapes;
    this.shapeNodes = [];
    const triangles = [];
    const normals = [];
    this.boxes = shapes.map(({ positions, normals: own, index }) => {
      const count = index.length / 3;
      const point = (list, triangle, corner) => {
        const at = index[triangle * 3 + corner] * 3;
        return [list[at], list[at + 1], list[at + 2]];
      };
      const bounds = new Float32Array(count * 6);
      for (let triangle = 0; triangle < count; triangle++) {
        const corners = [0, 1, 2].map((corner) => point(positions, triangle, corner));
        for (let axis = 0; axis < 3; axis++) {
          bounds[triangle * 6 + axis] = Math.min(...corners.map((corner) => corner[axis]));
          bounds[triangle * 6 + 3 + axis] = Math.max(...corners.map((corner) => corner[axis]));
        }
      }
      const { nodes, order } = buildTree(bounds, count, 3);
      const root = this.shapeNodes.length;
      const firstTriangle = triangles.length / 12;
      for (const node of nodes) this.shapeNodes.push({ ...node, first: node.first + (node.count ? firstTriangle : root) });
      for (const triangle of order) {
        const [a, b, c] = [0, 1, 2].map((corner) => point(positions, triangle, corner));
        triangles.push(...a, 0, ...subtract(b, a), 0, ...subtract(c, a), 0);
        for (let corner = 0; corner < 3; corner++) normals.push(...point(own, triangle, corner), 0);
      }
      return { root, low: nodes[0].low, high: nodes[0].high };
    });
    this.upload("triangles", new Float32Array(triangles));
    this.upload("normals", new Float32Array(normals));
  }

  setScene(scene) {
    this.scene = scene;
    this.materialNames = Object.keys(scene.materials);
    const materials = this.materialNames.flatMap((name) => {
      const { color, rough = 0.5, glow = [0, 0, 0], metal = 0, mirror = 0.04, glowSize = 0, glowFall = 0 } = scene.materials[name];
      return [...color, rough, ...glow, metal, mirror, glowSize, glowFall, 0];
    });

    const count = scene.parts.length;
    const parts = new Float32Array(count * 16);
    const wholes = new Uint32Array(parts.buffer);
    const bounds = new Float32Array(count * 6);
    const glows = [];
    let power = 0;
    scene.parts.forEach(({ shape, material, tone, matrix }, at) => {
      const { root, low, high } = this.boxes[shape];
      const corners = Array.from({ length: 8 }, (_, corner) => transform(matrix, [0, 1, 2].map((axis) => (corner & (1 << axis) ? high : low)[axis])));
      for (let axis = 0; axis < 3; axis++) {
        bounds[at * 6 + axis] = Math.min(...corners.map((corner) => corner[axis])) - 1e-4;
        bounds[at * 6 + 3 + axis] = Math.max(...corners.map((corner) => corner[axis])) + 1e-4;
      }
      parts.set([...inverse(matrix), tone], at * 16);
      wholes.set([root, this.materialNames.indexOf(material)], at * 16 + 13);

      const { glow, faint } = scene.materials[material];
      if (!glow || faint) return;
      const strength = brightness(glow);
      const { positions, index } = this.shapes[shape];
      const point = (corner) => transform(matrix, positions.slice(index[corner] * 3, index[corner] * 3 + 3));
      for (let corner = 0; corner < index.length; corner += 3) {
        const a = point(corner);
        const [side1, side2] = [subtract(point(corner + 1), a), subtract(point(corner + 2), a)];
        const area = length(cross(side1, side2)) / 2;
        if (area < 1e-9) continue;
        power += area * strength;
        glows.push([...a, power, ...side1, 0, ...side2, 0, ...scale(glow, 0.85), strength]);
      }
    });
    this.glowCount = glows.length;
    this.glowPower = power || 1;
    for (const glow of glows) glow[3] /= this.glowPower;

    // One buffer holds all trees: first those of the shapes, then the one of the parts.
    const { nodes, order } = buildTree(bounds, count, 1);
    this.root = this.shapeNodes.length;
    const all = [...this.shapeNodes, ...nodes.map((node) => ({ ...node, first: node.count ? order[node.first] : node.first + this.root }))];
    const tree = new Float32Array(all.length * 8);
    const links = new Uint32Array(tree.buffer);
    all.forEach(({ low, high, first, count: things }, at) => {
      tree.set(low, at * 8);
      links[at * 8 + 3] = first;
      tree.set(high, at * 8 + 4);
      links[at * 8 + 7] = things;
    });
    this.upload("nodes", tree);
    this.upload("parts", parts);
    this.upload("materials", new Float32Array(materials));
    this.upload("glows", new Float32Array(glows.length > 0 ? glows.flat() : 16));
  }

  setSize(width, height) {
    if (this.width === width && this.height === height) return;
    Object.assign(this, { width, height, smallWidth: Math.ceil(width / 4), smallHeight: Math.ceil(height / 4), sceneGroup: null });
    const make = (name, size, usage) => {
      this[name]?.destroy();
      this[name] = this.device.createBuffer({ size, usage });
    };
    for (const name of ["lightSum", "shapeSum", "colorSum", "before", "after"]) make(name, width * height * 16, STORAGE | COPY_DST);
    make("copies", this.smallWidth * this.smallHeight * 16 * 5, STORAGE);
    make("pixels", width * height * 8, STORAGE | COPY_SRC);
    make("result", width * height * 8, MAP_READ | COPY_DST);
  }

  /** `Scene` in trace.wgsl: four numbers in a row. */
  writeScene({ done, samples, row, seed }) {
    const { camera, lamps, planes, sun, sky, background, haze, limit } = this.scene;
    const forward = normalize(subtract(camera.to, camera.at));
    const right = normalize(cross(forward, camera.up ?? [0, 1, 0]));
    const half = Math.tan((camera.angle * Math.PI) / 360);
    const numbers = new Float32Array(200);
    const wholes = new Uint32Array(numbers.buffer);
    let at = 0;
    const put = (list, ...row) => {
      list.set(row, at);
      at += 4;
    };
    put(wholes, this.width, this.height, done, samples);
    put(wholes, row, seed, this.root, lamps.length);
    put(wholes, planes.length, this.glowCount, sun ? 1 : 0);
    put(numbers, this.glowPower, limit, sky.curve, haze?.depth ?? 0);
    put(numbers, ...camera.at, camera.lens);
    put(numbers, ...scale(right, (half * this.width) / this.height), camera.squeeze);
    put(numbers, ...scale(cross(right, forward), half), camera.shift[0]);
    put(numbers, ...forward, camera.shift[1]);
    put(numbers, ...camera.focus);
    for (const color of [sky.top, sky.middle, sky.bottom, background]) put(numbers, ...color);
    put(numbers, ...(haze?.color ?? [0, 0, 0]), haze?.density ?? 0);
    put(numbers, ...(haze?.light ?? [0, 0, 0]));
    if (sun) {
      const { at: middle, up = [0, 1, 0], distance, width, height, bar } = sun.window;
      const facing = normalize(sun.towards);
      const across = normalize(cross(up, facing));
      const upwards = cross(facing, across);
      put(numbers, ...facing, Math.cos((sun.size * Math.PI) / 180));
      put(numbers, ...sun.light);
      put(numbers, ...facing, dot(middle, facing) + distance);
      put(numbers, ...across, dot(middle, across));
      put(numbers, ...upwards, dot(middle, upwards));
      put(numbers, width, height, bar);
    } else at += 24;
    const planesAt = at + 5 * 20;
    for (const lamp of lamps) {
      const facing = normalize(subtract(lamp.to, lamp.at));
      const across = normalize(cross(Math.abs(facing[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], facing));
      put(numbers, ...lamp.at, lamp.haze ? 1 : 0);
      put(numbers, ...across, lamp.width / 2);
      put(numbers, ...cross(facing, across), lamp.height / 2);
      put(numbers, ...facing, lamp.soft);
      put(numbers, ...lamp.light);
    }
    at = planesAt;
    for (const plane of planes) {
      put(numbers, ...plane.normal, plane.distance);
      put(wholes, this.materialNames.indexOf(plane.material), plane.quiet ? 1 : 0);
    }
    this.upload("sceneNumbers", numbers, UNIFORM);
  }

  /** Runs one step of a picture over all its pixels, or over a part of them. */
  dispatch(encoder, pipeline, group, width, height) {
    const pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    pass.dispatchWorkgroups(Math.ceil(width / 8), Math.ceil(height / 8));
    pass.end();
  }

  group(layout, buffers) {
    return this.device.createBindGroup({ layout, entries: buffers.map((buffer, binding) => ({ binding, resource: { buffer } })) });
  }

  /** Follows the light, some rows or some samples at a time: as many as the card does in one piece of work. */
  async render({ width, height, samples, seed }) {
    const { queue } = this.device;
    this.setSize(width, height);
    this.samples = samples;
    const encoder = this.device.createCommandEncoder();
    for (const name of ["lightSum", "shapeSum", "colorSum"]) encoder.clearBuffer(this[name]);
    queue.submit([encoder.finish()]);

    this.rows ??= 64;
    this.perPiece ??= 1;
    for (let done = 0; done < samples; ) {
      const now = Math.min(this.perPiece, samples - done);
      for (let row = 0; row < height; ) {
        const rows = Math.min(this.rows, height - row);
        this.writeScene({ done, samples: now, row, seed });
        this.sceneGroup ??= this.group(this.tracing.getBindGroupLayout(0), [
          this.sceneNumbers, this.nodes, this.triangles, this.normals, this.parts, this.materials, this.glows, this.lightSum, this.shapeSum, this.colorSum,
        ]);
        const piece = this.device.createCommandEncoder();
        this.dispatch(piece, this.tracing, this.sceneGroup, width, rows);
        const start = performance.now();
        queue.submit([piece.finish()]);
        await queue.onSubmittedWorkDone();
        const took = performance.now() - start;
        row += rows;
        if (took < PIECE * 0.6) {
          if (this.rows < height) this.rows = Math.min(Math.ceil(height / 8) * 8, this.rows * 2);
          else if (this.perPiece < 16 && now === this.perPiece) this.perPiece *= 2;
        } else if (took > PIECE * 2) {
          if (this.perPiece > 1) this.perPiece /= 2;
          else this.rows = Math.max(8, (this.rows >> 4) << 3);
        }
      }
      done += now;
    }
  }

  /** The finished picture as raw pixels: red, green, blue and alpha with 16 bits each. */
  async develop({ exposure, bloom, halation, vignette, saturation, contrast, shadows, lights }) {
    const { width, height, smallWidth, smallHeight } = this;
    const encoder = this.device.createCommandEncoder();
    // Every step has numbers of its own: a buffer that is written twice before the work starts keeps the last ones.
    let steps = 0;
    const stepNumbers = (numbers, wholes) => {
      const data = new Float32Array(8);
      new Uint32Array(data.buffer).set(wholes);
      data.set(numbers, wholes.length);
      this.upload(`step${steps}`, data, UNIFORM);
      return this[`step${steps++}`];
    };

    for (let step = 0; step <= DENOISE_STEPS; step++) {
      const numbers = stepNumbers([this.samples], [width, height, step ? 1 << (step - 1) : 1, step ? 0 : 1]);
      const buffers = [numbers, this.lightSum, this.shapeSum, this.colorSum, this.before, this.after];
      this.dispatch(encoder, this.denoising, this.group(this.denoising.getBindGroupLayout(0), buffers), width, height);
      [this.before, this.after] = [this.after, this.before];
    }

    const settings = new Float32Array(20);
    new Uint32Array(settings.buffer).set([width, height, smallWidth, smallHeight]);
    settings.set([exposure, bloom, halation, vignette, saturation, contrast], 4);
    settings.set(shadows, 12);
    settings.set(lights, 16);
    this.upload("grade", settings, UNIFORM);
    const run = (step, [source, into, down, spread], stepWidth, stepHeight) => {
      const buffers = [this.grade, this.before, this.copies, this.pixels, stepNumbers([spread], [source, into, down])];
      this.dispatch(encoder, this.grading[step], this.group(this.gradeLayout, buffers), stepWidth, stepHeight);
    };
    run("shrink", [0, 0, 0, 1], smallWidth, smallHeight);
    GLOW.forEach((spread, at) => {
      const pixels = Math.max(0.7, (spread * height) / 1080);
      run("blur", [at, 4, 0, pixels], smallWidth, smallHeight);
      run("blur", [4, at + 1, 1, pixels], smallWidth, smallHeight);
    });
    run("develop", [0, 0, 0, 1], width, height);

    encoder.copyBufferToBuffer(this.pixels, 0, this.result, 0, width * height * 8);
    this.device.queue.submit([encoder.finish()]);
    await this.result.mapAsync(GPUMapMode.READ);
    const pixels = new Uint8Array(this.result.getMappedRange().slice(0));
    this.result.unmap();
    return pixels;
  }
}
