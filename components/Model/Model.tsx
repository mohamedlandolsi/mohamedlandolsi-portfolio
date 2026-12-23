import type { CSSProperties } from "react";
import type { Layout } from "@/lib/three/layout";
import { figureKey, getFigure, type FigureName } from "./figures";
import { ModelFrame } from "./ModelFrame";
import { stills } from "./stills";
import type { FigureLabel, Still } from "./types";
import "./model.css";

const PALETTES = ["dark", "light"] as const;
const LAYOUTS = ["wide", "narrow"] as const satisfies readonly Layout[];

/** Where a label stands on the still picture, for both layouts. model.css picks one of them. */
function placement({ at }: FigureLabel, still: Still | undefined): CSSProperties {
  const style: Record<string, string> = {};
  for (const layout of LAYOUTS) {
    const spot = still?.[layout].labels[at];
    if (!spot) continue;
    if (spot.x !== undefined) style[`--${layout}-x`] = `${spot.x}cqw`;
    style[`--${layout}-y`] = `${spot.y}cqh`;
    if (spot.matrix) style[`--${layout}-m`] = spot.matrix;
    if (spot.from) style[`--${layout}-from`] = `${spot.from}px`;
  }
  return style;
}

/**
 * A 3D model of real data (ADR P-16). The server sends a picture of it at rest, in both palettes, with
 * its labels in place; the page is complete with that. The 3D version takes over when the model comes
 * near the screen. A model has the shape of its picture; the class name can give it another height.
 */
export function Model({ figure: name, className = "", replay }: { figure: FigureName; className?: string; replay?: boolean }) {
  const figure = getFigure(name);
  const still = stills[name];
  if (still?.key !== figureKey(figure) && process.env.NODE_ENV === "production") {
    throw new Error(`The still pictures of "${name}" do not show its current data. Start the dev server and run: npm run stills`);
  }

  const frame: Record<string, string | number> = {};
  for (const layout of LAYOUTS) {
    const [width, height] = figure.sizes[layout];
    frame[`--${layout}-ratio`] = (width / height).toFixed(4);
    // Printed text is laid out at 16px for a picture of this width, and grows and shrinks with it.
    frame[`--${layout}-print`] = `${(1600 / width).toFixed(4)}cqw`;
  }

  return (
    <ModelFrame name={name} spec={figure.spec} sizes={figure.sizes} alt={figure.alt} note={figure.note} className={className} style={frame} replay={replay}>
      {still &&
        PALETTES.map((palette) => (
          <span key={palette} className="model-stills" data-palette={palette}>
            {LAYOUTS.map((layout) => (
              // eslint-disable-next-line @next/next/no-img-element -- small WebP files with a hash in their name; next/image adds a script and nothing else here
              <img
                key={layout}
                className="model-still"
                data-layout={layout}
                src={still[layout][palette]}
                width={figure.sizes[layout][0]}
                height={figure.sizes[layout][1]}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ))}
          </span>
        ))}
      <div className="model-fit" data-slim={figure.slim || undefined} data-unplaced={still ? undefined : ""}>
        {still &&
          LAYOUTS.map(
            (layout) =>
              still[layout].leads && (
                <svg key={layout} className="model-leads" data-layout={layout} viewBox={`0 0 ${figure.sizes[layout].join(" ")}`}>
                  <path d={still[layout].leads} />
                </svg>
              ),
          )}
        <svg className="model-leads" data-live-leads="" />
        {figure.labels.map((label) => (
          <div
            key={label.at}
            className="model-label"
            data-at={label.at}
            data-place={label.place}
            data-size={label.size}
            data-tone={label.tone}
            data-big={label.big || undefined}
            style={placement(label, still)}
          >
            {label.value && <b>{label.value}</b>} {label.text}
          </div>
        ))}
      </div>
    </ModelFrame>
  );
}
