"use client";

import { useEffect } from "react";

/** How far above the lower edge of the screen something has to be to count as reached, in pixels: about the height of a title. */
const EDGE = 60;

/**
 * Lights every part of the page once, when the reader reaches it (ADR P-24). `parts` is a CSS selector. A part below the screen
 * gets [data-light="off"], and "on" as soon as it is reached; what that looks like stands in app/home-motion.css. What is on the
 * screen from the start stays as it is, and so does everything without a script.
 */
export function LightUp({ parts }: { parts: string }) {
  useEffect(() => {
    const sight = new IntersectionObserver(
      (records) => {
        for (const { target, isIntersecting, boundingClientRect } of records) {
          const { dataset } = target as HTMLElement;
          if (isIntersecting) {
            if (dataset.light) dataset.light = "on";
            sight.unobserve(target);
          } else if (boundingClientRect.bottom <= 0 || boundingClientRect.top >= window.innerHeight) dataset.light = "off";
        }
      },
      { rootMargin: `0px 0px -${EDGE}px` },
    );
    for (const part of document.querySelectorAll(parts)) sight.observe(part);
    return () => sight.disconnect();
  }, [parts]);
  return null;
}
