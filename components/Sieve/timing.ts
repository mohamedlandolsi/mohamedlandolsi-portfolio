// The timing table from the design system (sieve.md), in ms from the start of the animation.
// sieve.css repeats the reveal, late-label and mark numbers in its delays.
export const TIMING = {
  /** The first companies leave the source. */
  moveStart: 250,
  /** Companies leave over this span, so the bands fill dot by dot. */
  launchSpread: 1100,
  /** Time from the source to a node, plus up to `travelJitter` more. */
  travel: 700,
  travelJitter: 300,
  /** Wide only: the track shows at trackStart; some of the companies that passed then run along it. */
  trackStart: 1500,
  trackRun: 650,
  end: 2700,
} as const;

/** The wide (horizontal) composition shows from this width up. Matches sieve.css. */
export const WIDE_QUERY = "(min-width: 1024px)";
