"use client";

import { useLayoutEffect } from "react";
import type { Sieve } from "@/lib/content";
import { play } from "./play";

// The figure renders its final state on the server. data-sieve then moves through:
//   final  server default, no JS, or not yet decided
//   armed  start state, set before the first paint when motion is allowed
//   play   runs once, when 25% of the figure is in view: a canvas sorts a mixed field of squares
//          into their rows, CSS shows the counts and the lane
//   done   back to the final state
//   skip   reduced motion, or JS arrived too late: the final state stays

const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Runs while the HTML is parsed on a full page load, so the start state is what paints first. */
// If the client code never arrives, the start state falls back to the final state after 4 s.
// Once it has arrived (data-waiting), the start state waits for the figure to scroll into view.
function armScript(id: string): string {
  return `(function(){var f=document.getElementById(${JSON.stringify(id)});if(!f)return;f.dataset.sieve=matchMedia(${JSON.stringify(MOTION_OK)}).matches?"armed":"skip";setTimeout(function(){if(f.dataset.sieve==="armed"&&!f.dataset.waiting)f.dataset.sieve="skip"},4000)})()`;
}

/** Share of the figure that must be on screen before the run plays. */
const THRESHOLD = 0.25;

export function SieveAnimator({ id, sieve }: { id: string; sieve: Sieve }) {
  useLayoutEffect(() => {
    const figure = document.getElementById(id);
    if (!figure) return;
    // Client-side navigations do not run the inline script, so decide here, still before paint.
    if (figure.dataset.sieve === "final") {
      figure.dataset.sieve = window.matchMedia(MOTION_OK).matches ? "armed" : "skip";
    }
    if (figure.dataset.sieve !== "armed") return;

    figure.dataset.waiting = "";
    let stop = () => {};
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        figure.dataset.sieve = "play";
        stop = play(figure, sieve, () => {
          figure.dataset.sieve = "done";
        });
      },
      { threshold: THRESHOLD },
    );
    observer.observe(figure);
    return () => {
      observer.disconnect();
      stop();
      delete figure.dataset.waiting;
      figure.dataset.sieve = "final";
    };
  }, [id, sieve]);

  // On the server this renders as a running script; on the client it is inert text, so React
  // neither warns nor runs it twice.
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: armScript(id) }}
    />
  );
}
