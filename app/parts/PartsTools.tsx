"use client";

import { useEffect } from "react";
import { getStage, getView } from "@/components/Model/loader";
import type { Figure, Placement } from "@/components/Model/types";
import { SMALLEST_PRINT } from "@/lib/three/layout";
import { stack } from "./stack";

export interface StillOrder {
  name: string;
  key: string;
  sizes: Figure["sizes"];
}

interface Picture {
  /** WebP, as a data URL. */
  image: string;
  labels: Record<string, Placement>;
  leads: string;
}

declare global {
  interface Window {
    /** Used by scripts/render-stills.mjs. */
    stills?: { orders: StillOrder[]; draw: typeof draw };
  }
}

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const round = (value: number) => Math.round(value * 100) / 100;
const percent = (element: HTMLElement, name: string) => round(Number.parseFloat(element.style.getPropertyValue(name)));

/**
 * Draws one model at rest at the size of its still picture and finds the places of its labels. The live
 * model takes them from there. The script asks for reduced motion, so a model shows its end state as soon
 * as it is there.
 */
async function draw(name: string, width: number, height: number): Promise<Picture> {
  const box = document.querySelector<HTMLElement>(`[data-figure="${name}"]`);
  if (!box) throw new Error(`There is no model "${name}" on this page`);
  // The page may limit the size of the box, so every limit goes.
  box.style.cssText = `position: fixed; left: 0; top: 0; width: ${width}px; height: ${height}px; min-width: 0; max-width: none; min-height: 0; max-height: none`;
  if (box.clientWidth !== width || box.clientHeight !== height) throw new Error(`"${name}" did not get the size of its picture`);
  await document.fonts.ready;
  let view = getView(box);
  for (; !view?.live; view = getView(box)) await frame();
  const drawn = view;
  const redraw = async () => {
    getStage()?.measure();
    while (drawn.dirty) await frame();
  };
  await redraw();
  // Every label of the column wants to stand beside its point. Drawn again, the lines go to the labels.
  const column = [...box.querySelectorAll<HTMLElement>('[data-place="column"]')];
  const middles = stack(
    column.map((element) => ({ y: drawn.spot(element.dataset.at ?? "")?.[1] ?? 0, height: element.offsetHeight })),
    height,
  );
  column.forEach((element, index) => element.style.setProperty("--y", `${(middles[index] / height) * 100}cqh`));
  await redraw();

  const labels: Record<string, Placement> = {};
  for (const element of box.querySelectorAll<HTMLElement>("[data-at]")) {
    const { at = "", place, size } = element.dataset;
    const spot: Placement = { y: percent(element, "--y") };
    if (place !== "column") spot.x = percent(element, "--x");
    if (place === "plate") {
      spot.matrix = element.style.getPropertyValue("--m");
      spot.from = Math.ceil((SMALLEST_PRINT * width) / view.printHeight(Number(size)));
    }
    labels[at] = spot;
  }
  const leads = [...box.querySelectorAll("[data-live-leads] path")].map((path) => path.getAttribute("d")).join("");
  const image = view.canvas.toDataURL("image/webp", 0.82);
  for (const element of column) element.style.removeProperty("--y");
  box.style.cssText = "";
  return { image, labels, leads };
}

/** Buttons that take the graphics context away and give it back, as a browser under load does. */
export function PartsTools({ orders }: { orders: StillOrder[] }) {
  useEffect(() => {
    window.stills = { orders, draw };
    return () => {
      delete window.stills;
    };
  }, [orders]);

  return (
    <p className="flex flex-wrap gap-3">
      <button type="button" className="model-button" onClick={() => getStage()?.renderer.forceContextLoss()}>
        Take the WebGL context away
      </button>
      <button type="button" className="model-button" onClick={() => getStage()?.renderer.forceContextRestore()}>
        Give it back
      </button>
    </p>
  );
}
