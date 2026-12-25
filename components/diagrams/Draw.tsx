import { useId, type ReactNode } from "react";

// Drawings with lines that no HTML layout can make: boxes, arrows and short notes in SVG. An SVG cannot set
// its text again on a small screen, so every drawing is made twice (diagrams.css shows the one that fits).

type Tone = "pass" | "human" | "plain";

interface DrawProps {
  layout: "wide" | "narrow";
  size: [width: number, height: number];
  /** Gets the start of the ids of its arrow heads. */
  children: (arrows: string) => ReactNode;
}

export function Draw({ layout, size: [width, height], children }: DrawProps) {
  const id = useId();
  return (
    <svg className="draw" data-layout={layout} viewBox={`-2 -2 ${width + 4} ${height + 4}`} width={width + 4} height={height + 4} aria-hidden="true">
      <defs>
        {(["plain", "pass", "human"] satisfies Tone[]).map((tone) => (
          <marker key={tone} id={`${id}${tone}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
            <path className="draw-tip" data-tone={tone} d="M0 0L8 4L0 8z" />
          </marker>
        ))}
      </defs>
      {children(id)}
    </svg>
  );
}

interface BoxProps {
  at: [x: number, y: number];
  size?: [width: number, height: number];
  title: string;
  note?: string;
  tone?: Tone;
}

export function Box({ at: [x, y], size: [width, height] = [178, 62], title, note, tone = "plain" }: BoxProps) {
  const middle = x + width / 2;
  return (
    <>
      <rect className="draw-box" data-tone={tone} x={x} y={y} width={width} height={height} rx="10" />
      <text x={middle} y={y + (note ? 27 : 37)} textAnchor="middle" fontWeight="500">
        {title}
      </text>
      {note && <Note at={[middle, y + 47]}>{note}</Note>}
    </>
  );
}

export function Wire({ d, arrows, tone = "plain" }: { d: string; arrows: string; tone?: Tone }) {
  return <path className="draw-wire" data-tone={tone} d={d} markerEnd={`url(#${arrows}${tone})`} />;
}

export function Note({ at: [x, y], anchor = "middle", children }: { at: [x: number, y: number]; anchor?: "start" | "middle" | "end"; children: string }) {
  return (
    <text className="draw-note" x={x} y={y} textAnchor={anchor}>
      {children}
    </text>
  );
}
