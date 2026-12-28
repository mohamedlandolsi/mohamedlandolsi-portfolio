import { Fragment, type CSSProperties } from "react";
import { preload } from "react-dom";
import { Mark } from "@/components/charts/Units";
import type { Layout } from "@/lib/three/layout";
import { figureKey, getFigure, type FigureName } from "./figures";
import { ModelFrame } from "./ModelFrame";
import { stills } from "./stills";
import type { Figure, FigureLabel, Still } from "./types";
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
 * The pictures are lazy, so the browser learns of the first one late. This names it in the head of the page, for the palette of the
 * system and for the layout: the wide one starts where a box between the page margins is 480px wide.
 */
function preloadStill(still: Still, from: number, largest?: boolean) {
  for (const palette of PALETTES) {
    const scheme = `(prefers-color-scheme: ${palette})`;
    const options = { as: "image", fetchPriority: largest ? "high" : "auto" } as const;
    preload(still.wide[palette], { ...options, media: `${scheme} and (min-width: ${Math.max(536, from)}px)` });
    if (from < 536) preload(still.narrow[palette], { ...options, media: `${scheme} and (max-width: 535.98px)` });
  }
}

/** The printed names as text, for the sizes at which the picture is too small to print them. Its description has them too. */
function Names({ figure: { names, labels }, still }: { figure: Figure; still: Still | undefined }) {
  const printed = labels.filter(({ place }) => place === "plate");
  if (!names || !still || printed.length === 0) return null;
  const from = (layout: Layout) => `${Math.max(...printed.map(({ at }) => still[layout].labels[at]?.from ?? 0))}px`;
  return (
    <p className="model-names" style={{ "--wide-from": from("wide"), "--narrow-from": from("narrow") } as CSSProperties} aria-hidden="true">
      <b>{names}</b>
      {printed.map(({ at, value, text }) => (
        <Fragment key={at}>
          {" "}
          <span>{[value, text].filter(Boolean).join(" ")}</span>
        </Fragment>
      ))}
    </p>
  );
}

interface ModelProps {
  figure: FigureName;
  className?: string;
  /** Adds the button "Run it again". */
  replay?: boolean;
  /** The short line under the model, where it has one. */
  short?: boolean;
  /** The camera swings in when the model comes on the screen, every time, and goes along with its place on it (ADR P-24). */
  travels?: boolean;
  /** The model of the first screen: its picture is fetched with the page. A number is the width from which the page shows it. */
  first?: boolean | number;
  /** The picture is the largest thing on the first screen of a phone, so it goes ahead of the scripts. */
  largest?: boolean;
}

/**
 * A 3D model of real data (ADR P-16). The server sends a picture of it at rest, in both palettes, with
 * its labels in place; the page is complete with that. The 3D version takes over when the model comes
 * near the screen. A model has the shape of its picture; the class name can give it another height.
 */
export function Model({ figure: name, className = "", replay, short, travels, first, largest }: ModelProps) {
  const figure = getFigure(name);
  const still = stills[name];
  if (still?.key !== figureKey(figure) && process.env.NODE_ENV === "production") {
    throw new Error(`The still pictures of "${name}" do not show its current data. Start the dev server and run: npm run stills`);
  }
  if (still && first) preloadStill(still, first === true ? 0 : first, largest);

  const frame: Record<string, string | number> = {};
  for (const layout of LAYOUTS) {
    const [width, height] = figure.sizes[layout];
    frame[`--${layout}-ratio`] = (width / height).toFixed(4);
    // Printed text is laid out at 16px for a picture of this width, and grows and shrinks with it.
    frame[`--${layout}-print`] = `${(1600 / width).toFixed(4)}cqw`;
  }

  return (
    <ModelFrame
      name={name}
      spec={figure.spec}
      sizes={figure.sizes}
      alt={figure.alt}
      note={(short && figure.short) || figure.note}
      names={<Names figure={figure} still={still} />}
      className={className}
      style={frame}
      replay={replay}
      travels={travels}
    >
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
            data-apart={label.apart || undefined}
            style={placement(label, still)}
          >
            {label.value && <b>{label.value}</b>} {label.mark && <Mark tone={label.mark} />}
            {label.text && <span>{label.text}</span>}
          </div>
        ))}
      </div>
    </ModelFrame>
  );
}
