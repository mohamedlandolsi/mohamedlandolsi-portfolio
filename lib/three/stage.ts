import { NeutralToneMapping, PCFShadowMap, WebGLRenderer, type DirectionalLightShadow, type Texture } from "three";
import { disposeScene, frame } from "./kit";
import type { Sizes } from "./layout";
import { PALETTES } from "./palettes";
import { createReflections } from "./reflections";
import type { Model, Theme } from "./types";
import { View } from "./view";

/**
 * One WebGL context draws every model on the site. Each model has a plain 2D canvas in the page; the
 * stage renders it off screen and copies the result over. So a page with six models still has one
 * context, one shader cache and one loop, and the loop stops when nothing moves.
 */
export class Stage {
  /** Public so the parts page can take the context away on purpose. */
  readonly renderer: WebGLRenderer;
  private readonly canvas = document.createElement("canvas");
  private readonly views = new Map<Element, View>();
  private readonly onScreen: IntersectionObserver;
  private readonly onResize: ResizeObserver;
  private size: [width: number, height: number] = [1, 1];
  /** Soft reflections, made once and used by every scene. */
  private reflections: Texture | null = null;
  /** One shadow map for all models: only one of them is drawn at a time. */
  private shadowMap: DirectionalLightShadow["map"] = null;
  private running = false;
  private last = 0;
  /** The graphics card took the context away. Until it returns, the page shows its still pictures. */
  private lost = false;

  constructor(private theme: Theme) {
    this.renderer = new WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.setScissorTest(true);
    this.canvas.addEventListener("webglcontextlost", () => this.lose());
    // Registered after the renderer's own listener, which rebuilds its state first.
    this.canvas.addEventListener("webglcontextrestored", () => void this.restore());

    this.onScreen = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const view = this.views.get(target);
          if (!view) continue;
          view.visible = isIntersecting;
          view.dirty ||= isIntersecting;
        }
        this.wake();
      },
      { rootMargin: "80px 0px" },
    );
    // The camera of some models goes along with their place on the screen.
    window.addEventListener("scroll", () => this.wake(), { passive: true });
    this.onResize = new ResizeObserver((entries) => {
      for (const { target } of entries) this.views.get(target)?.resize();
      this.wake();
    });
  }

  /** Makes the reflections. Has to finish before the first model is added. */
  async warm(): Promise<void> {
    this.reflections = await createReflections(this.renderer);
  }

  /** Puts a model into a box of the page. Nothing is drawn before `prepare` has finished. */
  add(box: HTMLElement, model: Model, sizes: Sizes, onLive: (live: boolean) => void): View {
    model.scene.environment = this.reflections;
    model.setPalette(PALETTES[this.theme]);
    const view = new View(box, model, sizes, () => this.wake(), onLive);
    this.views.set(box, view);
    this.onScreen.observe(box);
    this.onResize.observe(box);
    return view;
  }

  /** Compiles the shaders of a model in the background. */
  async prepare(view: View): Promise<void> {
    await this.renderer.compileAsync(view.model.scene, view.camera);
    view.ready = true;
    this.wake();
  }

  remove(view: View): void {
    this.views.delete(view.box);
    this.onScreen.unobserve(view.box);
    this.onResize.unobserve(view.box);
    view.dispose();
    disposeScene(view.model.scene);
  }

  setTheme(theme: Theme): void {
    if (theme === this.theme) return;
    this.theme = theme;
    for (const view of this.views.values()) {
      view.model.setPalette(PALETTES[theme]);
      view.dirty = true;
    }
    this.wake();
  }

  /** Measures and draws every model again. For the still pictures, which move the labels first. */
  measure(): void {
    for (const view of this.views.values()) view.resize();
    this.wake();
  }

  /** Starts the loop. It ends by itself when nothing moves. */
  wake(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    // A frame after a pause must not jump, and the first frame must not stand still.
    const seconds = Math.min(0.1, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    let moving = false;
    // A model is drawn once before it is on the screen, so that its still picture has stepped back when a reader gets there.
    const active = [...this.views.values()].filter((view) => view.visible || !view.live);
    // All of them look before the first one is drawn, because drawing moves labels.
    for (const view of active) view.look();
    for (const view of this.views.values()) {
      if (!active.includes(view) || !view.ready || this.lost) {
        // Its box has a new size, but it is not drawn now. The still picture fits every size.
        if (view.live && view.outgrown) view.setLive(false);
        continue;
      }
      const moved = view.step(seconds);
      if (moved || view.dirty) this.draw(view);
      moving ||= moved;
    }
    this.running = moving && !this.lost;
    if (this.running) requestAnimationFrame(this.tick);
  };

  private draw(view: View): void {
    const [width, height] = view.pixels;
    if (width > this.size[0] || height > this.size[1]) {
      this.size = [Math.max(width, this.size[0]), Math.max(height, this.size[1])];
      this.renderer.setSize(...this.size, false);
    }
    this.renderer.setViewport(0, 0, width, height);
    this.renderer.setScissor(0, 0, width, height);
    frame.value.set(width, height);
    const { scene, shadow } = view.model;
    shadow.map = this.shadowMap; // Null the first time: three.js then makes one.
    this.renderer.render(scene, view.camera);
    this.shadowMap = shadow.map;
    // A context can be gone before its event arrives. Then there is nothing to copy.
    if (this.renderer.getContext().isContextLost()) return;
    view.show(this.canvas, this.size[1] - height);
  }

  private lose(): void {
    this.lost = true;
    for (const view of this.views.values()) view.fallBack();
  }

  private async restore(): Promise<void> {
    await this.warm();
    // Taken away again in the meantime. When it returns, this starts once more.
    if (this.renderer.getContext().isContextLost() || !this.canCopy()) return;
    this.lost = false;
    for (const view of this.views.values()) {
      view.model.scene.environment = this.reflections;
      view.dirty = true;
    }
    this.wake();
  }

  /**
   * Whether a picture can still be copied from the canvas of the stage. When the graphics process of Chrome
   * has crashed and started again, the models are drawn as before but every copy is empty. Then the still
   * pictures stay.
   */
  private canCopy(): boolean {
    this.renderer.setClearColor(0xffffff, 1);
    this.renderer.clear();
    this.renderer.setClearColor(0x000000, 0);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    probe?.drawImage(this.canvas, 0, this.size[1] - 1, 1, 1, 0, 0, 1, 1);
    return probe?.getImageData(0, 0, 1, 1).data[3] === 255;
  }
}
