import type { CSSProperties } from "react";
import type { Sieve } from "@/lib/content";
import { bandPath, flowLayout, type FlowLayout, type Variant } from "./geometry";

const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const pct = (value: number, total: number) => `${(value / total) * 100}%`;

/** Inline custom properties for the CSS animation. */
const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** Positions an HTML element over the drawing, in percent, so it follows the scaling. */
function place(layout: FlowLayout, x: number, y: number): CSSProperties {
  return { left: pct(x, layout.width), top: pct(y, layout.height) };
}

function box(layout: FlowLayout, x: number, y: number, w: number, h: number): CSSProperties {
  return { ...place(layout, x, y), width: pct(w, layout.width), height: pct(h, layout.height) };
}

/** Delays of the late elements, in ms. They match TIMING (timing.ts). */
const LATE = { rows: 900, rowStep: 110, pass: 1500, track: 1500, stage: 1650, stageStep: 140, mark: 2350 };

/**
 * One composition of the flow: the source, one band per output (as wide as its count), the
 * nodes, their labels, and (wide) the track after scoring that ends at the review mark. The
 * bands are SVG; everything with text, and the halftone of the source, is HTML over it.
 */
export function SieveFlow({ sieve, label, variant }: { sieve: Sieve; label: string; variant: Variant }) {
  const layout = flowLayout(sieve, variant);
  const { source, gate, node, bands, track } = layout;
  const pass = bands[0];
  const wide = variant === "wide";
  const id = `sieve-${variant}`;
  const stages = sieve.next.slice(0, -1);
  const review = sieve.next[sieve.next.length - 1];

  return (
    <div className={`sieve-flow sieve-${variant}`}>
      <div className="relative" data-composition={variant}>
        <svg viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label={label}>
          <g>
            {/* The rejected bands first, so the band of companies that passed is drawn on top. */}
            {[...bands].reverse().map((band) => (
              <path key={band.index} d={bandPath(layout, band)} className={band.index === -1 ? "sieve-band sieve-band-pass" : "sieve-band"} />
            ))}
            {bands.map((band) => (
              <rect
                key={band.index}
                x={node.x}
                y={band.t0}
                width={node.w}
                height={band.h}
                rx="1"
                className={band.index === -1 ? "sieve-node sieve-node-pass" : "sieve-node"}
              />
            ))}
          </g>
        </svg>

        <div aria-hidden="true">
          {/* The source: the whole run, the top slice in cyan for the ones that passed. The bands split
              at its edge, where the rules apply, so no gate line is drawn: only its label. */}
          <span className="sieve-source" style={box(layout, source.x, source.y + source.passH, source.w, source.h - source.passH)} />
          <span className="sieve-source sieve-source-pass" style={box(layout, source.x, source.y, source.w, source.passH)} />
          <span className="sieve-label sieve-tag" style={place(layout, gate.x, gate.y1)}>
            {sieve.gate_label}
          </span>

          <span className="sieve-label sieve-number" style={place(layout, 0, 0)}>
            <span className="type-metric">{sieve.input.value}</span>
            <span className="type-meta">{upperFirst(sieve.input.label)}</span>
          </span>
          {/* Wide: a headline beside 377, there from the start. Narrow: beside its node, after the play. */}
          <span
            className={`sieve-label sieve-number ${wide ? "" : "sieve-number-side sieve-late"}`}
            style={{ ...(wide ? place(layout, node.x, 0) : place(layout, layout.labelX, pass.t0 - 4)), ...vars({ "--t": `${LATE.pass}ms` }) }}
          >
            <span className="type-metric">{sieve.passed.value}</span>
            <span className="type-meta sieve-pass-label">{upperFirst(sieve.passed.label)}</span>
          </span>

          {track && (
            <>
              <span
                className="sieve-track sieve-late"
                style={{ left: pct(track.x0, layout.width), width: pct(track.x1 - track.x0, layout.width), top: pct(track.y, layout.height), ...vars({ "--t": `${LATE.track}ms` }) }}
              />
              {track.stops.map((x, index) => (
                <span key={x}>
                  <span className="sieve-stop sieve-late" style={{ ...place(layout, x, track.y), ...vars({ "--t": `${LATE.stage + index * LATE.stageStep}ms` }) }} />
                  <span
                    className="sieve-label sieve-stage sieve-late"
                    style={{ ...place(layout, x, track.y), ...vars({ "--t": `${LATE.stage + index * LATE.stageStep}ms` }) }}
                  >
                    {stages[index]}
                  </span>
                </span>
              ))}
              <span className="sieve-mark" style={{ ...place(layout, track.x1, track.y), ...vars({ "--t": `${LATE.mark}ms` }) }}>
                {review}
              </span>
            </>
          )}
        </div>

        <ul className="sieve-rows" aria-label="Rejected by rules">
          {bands.slice(1).map((band, order) => {
            const bin = sieve.rejected[band.index];
            const ruleId = `${id}-rule-${band.index}`;
            return (
              <li
                key={bin.reason}
                className="sieve-row"
                style={{
                  ...place(layout, layout.labelX, band.t0 + band.h / 2),
                  width: pct(layout.width - layout.labelX, layout.width),
                  ...vars({ "--t": `${LATE.rows + order * LATE.rowStep}ms` }),
                }}
                // On phones the rule is a tooltip, so the row takes focus; on desktop it is printed.
                {...(wide ? {} : { tabIndex: 0, "aria-describedby": ruleId, "data-tip-host": "" })}
              >
                <span className="sieve-count" data-count={bin.count} data-index={band.index}>
                  {bin.count}
                </span>
                <span className="sieve-reason">{bin.reason}</span>
                <span id={ruleId} role={wide ? undefined : "tooltip"} className="sieve-rule">
                  {bin.rule}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {!wide && (
        <ol className="sieve-stages" aria-hidden="true">
          <li className="sieve-stage-first sieve-late" style={vars({ "--t": `${LATE.track}ms` })}>
            {sieve.passed.value} {sieve.passed.label.toLowerCase()}
          </li>
          {stages.map((stage, index) => (
            <li key={stage} className="sieve-late" style={vars({ "--t": `${LATE.stage + index * LATE.stageStep}ms` })}>
              {stage}
            </li>
          ))}
          <li className="sieve-stage-review sieve-late" style={vars({ "--t": `${LATE.mark}ms` })}>
            {review}
          </li>
        </ol>
      )}
    </div>
  );
}
