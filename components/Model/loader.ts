import type { Stage, View } from "@/lib/three";
import type { Sizes } from "@/lib/three/layout";
import type { ModelSpec, Theme } from "@/lib/three/types";

// Brings the 3D models into a page that already shows their still pictures. three.js is requested after
// the page has loaded, and only when a model comes near the screen. The work is cut into small steps, one
// model at a time, so the page keeps answering. One stage serves every page of a visit.

/** Seconds the first run of a model may take. Longer ones play faster. */
const LONGEST_RUN = 4.6;
/** Share of a model that has to be on screen before it plays. */
const IN_VIEW = 0.3;

interface Entry {
  readonly box: HTMLElement;
  readonly spec: ModelSpec;
  readonly sizes: Sizes;
  onLive: (live: boolean) => void;
  /** Near the screen, or asked for with the button. */
  wanted: boolean;
  /** Has been on screen, so its run may start. */
  seen: boolean;
  played: boolean;
  failed: boolean;
  view: View | null;
}

export interface MountedModel {
  /** Loads the model now, for a reader who asked for it. */
  load(): void;
  replay(): void;
  /** For the cleanup of an effect. The model stays as long as its element is in the document. */
  release(): void;
}

/** What a list beside a model wants from it: the part it shows, and to hear which one a reader chose on the model. */
interface Choice {
  part: string | null;
  pick: (part: string) => void;
}

const entries = new Map<Element, Entry>();
const choices = new WeakMap<Element, Choice>();
let stage: Stage | null = null;
/** The entry whose model is being made. */
let building: Entry | null = null;
let working = false;
let near: IntersectionObserver | null = null;
let onScreen: IntersectionObserver | null = null;

const nextStep = () => new Promise<void>((resolve) => setTimeout(resolve));
const isCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const currentTheme = (): Theme => (getComputedStyle(document.documentElement).colorScheme === "light" ? "light" : "dark");

/** The reader's browser asks for less data, so nothing is loaded without a click. */
function savesData(): boolean {
  return (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
}

/** Whether the graphics card can draw the models. Without one, the still pictures stay and nothing is downloaded. */
let drawable: boolean | null = null;
function canDraw(): boolean {
  if (drawable === null) {
    const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    drawable = context !== null;
  }
  return drawable;
}

/** Whether a model only loads when the reader asks for it. */
export function loadsOnRequest(): boolean {
  return savesData() && canDraw();
}

/** Resolves when the page has loaded and the browser has nothing more urgent to do. */
async function quiet(): Promise<void> {
  if (document.readyState !== "complete") {
    await new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
  }
  await new Promise<void>((resolve) => {
    if ("requestIdleCallback" in window) requestIdleCallback(() => resolve(), { timeout: 2000 });
    else setTimeout(resolve, 200); // Safari
  });
}

/** Keeps the models in the palette of the page. */
function follow(target: Stage): void {
  const update = () => target.setTheme(currentTheme());
  new MutationObserver(update).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", update);
}

async function build(entry: Entry): Promise<void> {
  const three = await import("@/lib/three");
  if (!stage) {
    await nextStep();
    const made = new three.Stage(currentTheme());
    await nextStep();
    await made.warm();
    follow(made);
    stage = made;
  }
  await nextStep();
  const model = three.createModel(entry.spec);
  await nextStep();
  entry.view = stage.add(entry.box, model, entry.sizes, (live) => entry.onLive(live));
  const choice = choices.get(entry.box);
  if (choice) entry.view.tie(choice.pick, choice.part);
  // Waits at its first moment until it is seen. Under reduced motion it shows its end state right away.
  if (!isCalm()) entry.view.wait();
  await stage.prepare(entry.view);
  start(entry);
}

function nextEntry(): Entry | undefined {
  return [...entries.values()].find((entry) => entry.wanted && !entry.view && !entry.failed && entry.box.isConnected);
}

async function work(): Promise<void> {
  if (working || !canDraw()) return;
  working = true;
  await quiet();
  for (let entry = nextEntry(); entry; entry = nextEntry()) {
    building = entry;
    try {
      await build(entry);
    } catch (error) {
      // The still picture stays. Only a developer needs to know why.
      entry.failed = true;
      if (entry.view) stage?.remove(entry.view);
      entry.view = null;
      if (process.env.NODE_ENV === "development") console.error("A 3D model could not be shown", error);
    }
    building = null;
    sweep();
  }
  working = false;
}

/** Plays a model once, as soon as it is both ready and on screen. */
function start(entry: Entry): void {
  const { view } = entry;
  if (!view?.ready || !entry.seen || entry.played) return;
  entry.played = true;
  if (!isCalm()) {
    view.play(Math.max(1, view.model.run.length / LONGEST_RUN));
  } else {
    if (!view.model.run.done) view.model.run.finish();
    view.rest();
  }
}

/** A model that travels has left the screen. When it comes back, it arrives and runs again. */
function rewind(entry: Entry): void {
  if (!entry.played || !entry.box.hasAttribute("data-travels") || isCalm()) return;
  entry.seen = entry.played = false;
  entry.view?.wait();
}

/** Frees the models whose element has left the document. A page that is only hidden keeps its models. */
function sweep(): void {
  for (const [box, entry] of entries) {
    if (box.isConnected || entry === building) continue;
    entries.delete(box);
    if (entry.view) stage?.remove(entry.view);
  }
}

function observers(): { near: IntersectionObserver; onScreen: IntersectionObserver } {
  near ??= new IntersectionObserver(
    (records) => {
      for (const { target, isIntersecting } of records) {
        const entry = entries.get(target);
        if (entry && isIntersecting) entry.wanted = true;
      }
      void work();
    },
    { rootMargin: "500px 0px" },
  );
  onScreen ??= new IntersectionObserver(
    (records) => {
      for (const { target, isIntersecting, intersectionRatio } of records) {
        const entry = entries.get(target);
        if (!entry) continue;
        if (!isIntersecting) rewind(entry);
        if (intersectionRatio < IN_VIEW) continue;
        entry.seen = true;
        start(entry);
      }
    },
    { threshold: [0, IN_VIEW] },
  );
  return { near, onScreen };
}

/** Connects the element of a model with its data. Called again when a hidden page is shown again. */
export function mountModel(box: HTMLElement, spec: ModelSpec, sizes: Sizes, onLive: (live: boolean) => void): MountedModel {
  sweep();
  let entry = entries.get(box);
  if (!entry) {
    entry = { box, spec, sizes, onLive, wanted: false, seen: false, played: false, failed: false, view: null };
    entries.set(box, entry);
  }
  const mounted = entry;
  mounted.onLive = onLive;
  const watch = observers();
  if (!savesData()) watch.near.observe(box);
  watch.onScreen.observe(box);
  return {
    load() {
      mounted.wanted = true;
      void work();
    },
    replay() {
      if (mounted.view?.live) mounted.view.play(1);
    },
    release() {
      watch.near.unobserve(box);
      watch.onScreen.unobserve(box);
      sweep();
    },
  };
}

/**
 * Ties a model to a list of its parts. `part` is the one the list shows: it comes forward when the model has
 * run. `pick` hears which part a reader chose on the model. The function it returns brings a part forward.
 */
export function tieParts(box: Element, part: string | null, pick: (part: string) => void): (part: string | null) => void {
  const choice: Choice = { part, pick };
  choices.set(box, choice);
  getView(box)?.tie(pick, part);
  return (part) => {
    choice.part = part;
    getView(box)?.choose(part);
  };
}

/** For the parts page and the still pictures. */
export function getStage(): Stage | null {
  return stage;
}

export function getView(box: Element): View | null {
  return entries.get(box)?.view ?? null;
}
