import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { NARROW, type Sizes } from "./layout";
import type { Model, Point } from "./types";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

interface Label {
  element: HTMLElement;
  at: string;
  /** In the column beside the model, printed on a plate, or standing over its point. */
  place: string;
  /** Height of printed text, in scene units. */
  size: number;
  /** For the column: the left edge and the middle of the label. */
  left: number;
  middle: number;
  /** For the column: the line to its point. */
  lead: SVGPathElement | null;
}

/**
 * How the camera travels, for a model with [data-travels]: where it comes from when a run starts, and how far it goes along with
 * the place of the model on the screen, as if the reader looked down on it at the lower edge and across it at the upper one.
 * Angles in radians, `far` as a share of the distance. `rate` is the speed of a spring that comes to rest without swinging back.
 */
const ARRIVE = { turn: -0.42, lift: 0.13, far: 0.16, rate: 2.2 };
const PASS = { turn: -0.07, lift: 0.08 };
/** Closer than this to its place, a movement has ended. */
const NEAR = 0.001;

const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Whether a point lies inside a polygon. */
function isInside(x: number, y: number, corners: readonly (readonly [x: number, y: number])[]): boolean {
  let inside = false;
  corners.forEach(([ax, ay], index) => {
    const [bx, by] = corners[(index + 1) % corners.length];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  });
  return inside;
}

/**
 * One model on the page: its camera, the plain 2D canvas it is copied to, and its HTML labels. The still
 * picture is the layout. The live model is that picture in 3D, at the size the page gives it, so nothing
 * moves when it takes over. That is why places in here are pixels of the still picture.
 */
export class View {
  readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  readonly camera: PerspectiveCamera;
  /** On screen, or close to it. */
  visible = false;
  /** Shaders are compiled, so drawing does not block the page. */
  ready = false;
  /** Has to be drawn again although nothing moves. */
  dirty = true;
  /** Size the picture on the canvas should have, in device pixels. */
  pixels: [width: number, height: number] = [1, 1];
  /** Playback speed. */
  rate = 1;
  /** Whether the canvas shows the model yet. Until then the still picture is visible. */
  live = false;

  /** Size of the box, in pixels of the page. */
  private width = 1;
  private height = 1;
  /** The area of the still picture inside the box. The model and its labels stay in it. */
  private readonly fit: HTMLElement;
  /** Size of the still picture, and how much larger it is on this page. */
  private still: Sizes["wide"] = [1, 1];
  private zoom = 1;
  /** Pixels per scene unit, at the middle of the model. */
  private scale = 1;
  /** Width of the label column, 0 without one. */
  private column = 0;
  private readonly tilt = { x: 0, y: 0, toX: 0, toY: 0 };
  /** Whether the camera travels, how much of its way in is left (from 1 to 0), and for how many seconds it has been on it. */
  private readonly travels: boolean;
  private away = 0;
  private since: number | null = null;
  /** Where the middle of the model is: 1 at the lower edge of the screen, -1 at the upper one. */
  private readonly pass = { at: 0, to: 0 };
  private readonly labels: Label[];
  private readonly leads: SVGSVGElement | null;
  /** The part that stays forward, and who is told when the reader points at another one. */
  private chosen: string | null = null;
  private pick: ((part: string) => void) | null = null;
  /** A run shows the whole model. The chosen part comes forward when it is over. */
  private playing = false;
  private readonly listeners = new AbortController();
  private readonly scratch = new Vector3();

  constructor(
    readonly box: HTMLElement,
    readonly model: Model,
    private readonly sizes: Sizes,
    private readonly wake: () => void,
    private readonly onLive: (live: boolean) => void,
  ) {
    const canvas = box.querySelector("canvas");
    const context = canvas?.getContext("2d");
    const fit = box.querySelector<HTMLElement>(".model-fit");
    if (!canvas || !context || !fit) throw new Error("A model needs a canvas to be copied to and an area for its labels");
    this.canvas = canvas;
    this.context = context;
    this.fit = fit;
    this.camera = new PerspectiveCamera(model.camera.fov);
    this.travels = box.hasAttribute("data-travels");
    this.leads = box.querySelector<SVGSVGElement>("svg[data-live-leads]");
    this.leads?.replaceChildren();
    this.labels = [...box.querySelectorAll<HTMLElement>("[data-at]")].map((element) => {
      const { at = "", place = "above", size = "1" } = element.dataset;
      const lead = this.leads && place === "column" ? document.createElementNS("http://www.w3.org/2000/svg", "path") : null;
      if (lead) this.leads?.append(lead);
      return { element, at, place, size: Number(size), left: 0, middle: 0, lead };
    });
    this.resize();
    this.listen();
  }

  dispose(): void {
    this.listeners.abort();
  }

  /** Lets a reader choose a part of the model with the pointer, `part` to begin with. `pick` is told which one. */
  tie(pick: (part: string) => void, part: string | null): void {
    this.pick = pick;
    this.chosen = part;
  }

  /** Goes back to the first moment of its run and waits there. */
  wait(): void {
    this.playing = false;
    this.since = null;
    this.away = this.travels ? 1 : 0;
    this.model.run.hold(0);
    this.dirty = true;
    this.wake();
  }

  /** Runs the model from its start. */
  play(rate: number): void {
    this.rate = rate;
    this.playing = true;
    if (this.away > 0) this.since = 0;
    this.bring(null);
    this.model.run.play();
  }

  /** The end of a run: the chosen part comes forward. */
  rest(): void {
    this.playing = false;
    this.bring(this.chosen);
  }

  /** Brings a part forward, until another one is chosen. `null` brings the whole model back. */
  choose(part: string | null): void {
    this.chosen = part;
    this.bring(part);
  }

  private bring(part: string | null): void {
    this.model.highlight?.(part);
    for (const { element, at } of this.labels) element.toggleAttribute("data-back", part !== null && at !== part);
    this.dirty = true;
    this.wake();
  }

  /** The part under the pointer. */
  private partAt({ clientX, clientY }: MouseEvent): string | null {
    const { left, top } = this.fit.getBoundingClientRect();
    const x = (clientX - left) / this.zoom;
    const y = (clientY - top) / this.zoom;
    return this.model.parts?.find(({ corners }) => isInside(x, y, corners.map((corner) => this.project(...corner))))?.name ?? null;
  }

  /** Whether the box has got another size since the picture on the canvas was drawn. */
  get outgrown(): boolean {
    return this.canvas.width !== this.pixels[0] || this.canvas.height !== this.pixels[1];
  }

  /** Measures the box, and where the labels of the column stand. */
  resize(): void {
    const bounds = this.box.getBoundingClientRect();
    // A page that is kept but hidden has no size. Its models keep their last picture for the way back.
    if (!bounds.width || !bounds.height) return;
    this.width = Math.round(bounds.width);
    this.height = Math.round(bounds.height);
    const density = Math.min(window.devicePixelRatio || 1, this.width > 900 ? 1.75 : 2);
    this.pixels = [Math.round(this.width * density), Math.round(this.height * density)];
    this.still = this.sizes[bounds.width < NARROW ? "narrow" : "wide"];
    this.leads?.setAttribute("viewBox", `0 0 ${this.still.join(" ")}`);
    const area = this.fit.getBoundingClientRect();
    this.zoom = area.width / this.still[0];
    this.column = 0;
    for (const label of this.labels) {
      if (label.place !== "column") continue;
      const { left, top, height } = label.element.getBoundingClientRect();
      label.left = (left - area.left) / this.zoom;
      label.middle = (top + height / 2 - area.top) / this.zoom;
      this.column = this.still[0] - label.left;
    }
    this.dirty = true;
  }

  /** Looks where on the screen the model is now. */
  look(): void {
    if (!this.travels) return;
    const { top, height } = this.box.getBoundingClientRect();
    this.pass.to = reducedMotion.matches ? 0 : MathUtils.clamp(((top + height / 2) / window.innerHeight) * 2 - 1, -1, 1);
    // Nobody has seen it yet, so it does not have to move there.
    if (this.away === 1) this.pass.at = this.pass.to;
  }

  /** Moves the model on. Returns true while something moves. */
  step(seconds: number): boolean {
    const { tilt, pass } = this;
    const dx = tilt.toX - tilt.x;
    const dy = tilt.toY - tilt.y;
    const dp = pass.to - pass.at;
    let turning = Math.abs(dx) > NEAR || Math.abs(dy) > NEAR || Math.abs(dp) > NEAR;
    if (turning) {
      const share = 1 - Math.exp(-seconds * 6);
      tilt.x += dx * share;
      tilt.y += dy * share;
      pass.at += dp * share;
    }
    if (this.since !== null) {
      turning = true;
      this.since += seconds;
      const way = this.since * ARRIVE.rate;
      this.away = (1 + way) * Math.exp(-way);
      if (this.away < NEAR) {
        this.away = 0;
        this.since = null;
      }
    }
    if (turning || this.dirty) this.aim();
    const running = this.model.run.update(seconds * this.rate);
    if (this.playing && !running) this.rest();
    return running || turning;
  }

  /** Copies the finished picture from the canvas of the stage, moves the labels to it, and the still picture steps back. */
  show(source: HTMLCanvasElement, top: number): void {
    // Nothing can be copied to a canvas that lost its picture. It is drawn once it is back. (Older browsers cannot tell.)
    if (this.context.isContextLost?.()) return;
    const [width, height] = this.pixels;
    // A new size erases the canvas. So it gets one only now, when the new picture is there.
    if (this.outgrown) [this.canvas.width, this.canvas.height] = this.pixels;
    else this.context.clearRect(0, 0, width, height);
    this.context.drawImage(source, 0, top, width, height, 0, 0, width, height);
    this.dirty = false;
    this.place();
    if (!this.live) this.setLive(true);
  }

  /** Nothing can be drawn now, so the still picture is back. It shows the end of a run, so a run that was cut off ends too. */
  fallBack(): void {
    if (!this.model.run.done) this.model.run.finish();
    this.away = 0;
    this.since = null;
    if (this.playing) this.rest();
    if (this.live) this.setLive(false);
    this.dirty = true;
  }

  /** `false` brings the still picture and its label places back. */
  setLive(live: boolean): void {
    this.live = live;
    this.box.toggleAttribute("data-live", live);
    if (!live) {
      for (const { element } of this.labels) {
        for (const name of ["--x", "--y", "--m"]) element.style.removeProperty(name);
      }
    }
    this.onLive(live);
  }

  /** How tall printed text comes out. The view from above flattens it. */
  printHeight(size: number): number {
    return this.scale * size * Math.sin(MathUtils.degToRad(this.model.camera.el));
  }

  /** Where a named point of the model is. */
  spot(at: string): [x: number, y: number] | null {
    const point = this.model.anchors[at];
    return point ? this.project(...point) : null;
  }

  /**
   * Fits the model into its still picture, minus the space its labels need, and points the camera so
   * that the box shows this picture at its size. Scale and centre come from the resting angle, so the
   * model does not breathe while it tilts.
   */
  private aim(): void {
    const { camera, model, tilt, pass, away, zoom } = this;
    const [width, height] = this.still;
    const pad = model.pad(width);
    const padRight = this.column ? this.column + (width < NARROW ? 8 : 16) : pad.r;
    const roomX = width - pad.l - padRight;
    const roomY = height - pad.t - pad.b;

    const az = MathUtils.degToRad(model.camera.az);
    const el = MathUtils.degToRad(model.camera.el);
    const right: Point = [Math.cos(az), 0, -Math.sin(az)];
    const back: Point = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
    const up: Point = [back[1] * right[2] - back[2] * right[1], back[2] * right[0] - back[0] * right[2], back[0] * right[1] - back[1] * right[0]];
    const at = (x: number, y: number): Point => [right[0] * x + up[0] * y, right[1] * x + up[1] * y, right[2] * x + up[2] * y];
    const half = Math.tan(MathUtils.degToRad(model.camera.fov) / 2);

    let cx = 0;
    let cy = 0;
    let scale = 1;
    let distance = 1e6;
    // The near side of a model looks bigger, so the fit is refined a few times with the real perspective.
    for (let pass = 0; pass < 5; pass++) {
      const centre = at(cx, cy);
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (const point of model.outline) {
        const offset: Point = [point[0] - centre[0], point[1] - centre[1], point[2] - centre[2]];
        const near = distance / (distance - dot(offset, back));
        const x = dot(offset, right) * near;
        const y = dot(offset, up) * near;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      scale = Math.min(roomX / (x1 - x0), roomY / (y1 - y0));
      cx += (x0 + x1) / 2;
      cy += (y0 + y1) / 2;
      distance = height / scale / (2 * half);
    }
    this.scale = scale;

    const target = new Vector3(...at(cx, cy));
    const turn = az + tilt.x * 0.16 + pass.at * PASS.turn + away * ARRIVE.turn;
    const lift = el - tilt.y * 0.07 + pass.at * PASS.lift + away * ARRIVE.lift;
    // The canvas covers the whole box. A box taller than the picture sees more of the scene, from the same place.
    camera.fov = MathUtils.radToDeg(2 * Math.atan((half * this.height) / (height * zoom)));
    camera.aspect = this.width / this.height;
    camera.near = Math.max(1, distance - 220);
    camera.far = distance + 260;
    camera.position
      .set(Math.sin(turn) * Math.cos(lift), Math.sin(lift), Math.cos(turn) * Math.cos(lift))
      .multiplyScalar(distance * (1 + away * ARRIVE.far))
      .add(target);
    camera.lookAt(target);
    camera.setViewOffset(this.width, this.height, ((padRight - pad.l) / 2) * zoom, ((pad.b - pad.t) / 2) * zoom, this.width, this.height);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  /** Where a point of the scene is. The still picture lies in the middle of the box. */
  private project(x: number, y: number, z: number): [x: number, y: number] {
    const { still, zoom, scratch } = this;
    scratch.set(x, y, z).project(this.camera);
    return [(still[0] + (scratch.x * this.width) / zoom) / 2, (still[1] - (scratch.y * this.height) / zoom) / 2];
  }

  /**
   * Labels are real HTML. Those of the column stand still, and their lines follow the model. For the others
   * this writes where their points are, as a share of the picture, so they keep their places while the page
   * changes its size. components/Model/model.css turns that into a transform, the same one for the live
   * model and for the still picture.
   */
  private place(): void {
    const [width, height] = this.still;
    for (const { element, at, place, size, left, middle, lead } of this.labels) {
      const point = this.model.anchors[at];
      if (!point) continue;
      const [x, y] = this.project(...point);
      if (place === "column") {
        const end = left - 10;
        const bend = end - 18;
        // A label right beside its point needs no line.
        lead?.setAttribute("d", x < bend ? `M${x.toFixed(1)} ${y.toFixed(1)}H${bend.toFixed(1)}L${end.toFixed(1)} ${middle.toFixed(1)}` : "");
        continue;
      }
      const { style } = element;
      style.setProperty("--x", `${((x / width) * 100).toFixed(3)}cqw`);
      style.setProperty("--y", `${((y / height) * 100).toFixed(3)}cqh`);
      if (place !== "plate") continue;
      // Printed on the plate: one scene unit to the right and one towards the reader, as seen on screen.
      const [ax, ay] = this.project(point[0] + 1, point[1], point[2]);
      const [bx, by] = this.project(point[0], point[1], point[2] + 1);
      const matrix = [ax - x, ay - y, bx - x, by - y].map((value) => ((value * size) / 16).toFixed(4));
      style.setProperty("--m", `${matrix.join(", ")}, 0, 0`);
    }
  }

  /** The canvas can lose its picture. A mouse tilts the model a little, and a label under it brings its part forward. */
  private listen(): void {
    const { signal } = this.listeners;
    // When the graphics process of the browser starts again, this canvas loses its picture as well, and comes back empty.
    this.canvas.addEventListener("contextlost", () => this.fallBack(), { signal });
    this.canvas.addEventListener("contextrestored", () => this.wake(), { signal });

    const area = this.box.closest<HTMLElement>("[data-tilt-area]") ?? this.box;
    area.addEventListener(
      "pointermove",
      (event) => {
        if (reducedMotion.matches || !finePointer.matches) return;
        const bounds = area.getBoundingClientRect();
        this.tilt.toX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
        this.tilt.toY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
        this.wake();
      },
      { signal, passive: true },
    );
    area.addEventListener(
      "pointerleave",
      () => {
        this.tilt.toX = this.tilt.toY = 0;
        this.wake();
      },
      { signal },
    );

    if (!this.model.highlight) return;
    // With a list beside it, the whole plate answers. Without one, only the labels do.
    let under: string | null = null;
    const enter = (part: string | null) => {
      if (part === under) return;
      under = part;
      this.box.style.cursor = part ? "pointer" : "";
      this.bring(part ?? (this.playing ? null : this.chosen));
    };
    this.box.addEventListener("pointermove", (event) => this.pick && finePointer.matches && enter(this.partAt(event)), { signal, passive: true });
    this.box.addEventListener("pointerleave", () => this.pick && enter(null), { signal });
    this.box.addEventListener(
      "click",
      (event) => {
        const part = this.pick && this.partAt(event);
        if (part) this.pick?.(part);
      },
      { signal },
    );
    for (const { element, at } of this.labels) {
      element.addEventListener("pointerenter", () => this.pick || this.bring(at), { signal });
      element.addEventListener("pointerleave", () => this.pick || this.bring(null), { signal });
    }
  }
}
