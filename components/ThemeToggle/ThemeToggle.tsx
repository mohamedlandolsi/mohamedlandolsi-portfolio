"use client";

import type { MouseEvent } from "react";

/** The palette that is not on the screen now. */
function otherPalette() {
  const current = document.documentElement.dataset.theme ?? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  return current === "light" ? "dark" : "light";
}

/** Fetches the rendered pictures of the other palette (components/Film) that are on the screen now. */
function fetchPictures() {
  const pictures = [...document.querySelectorAll<HTMLImageElement>(`.film-picture[data-palette="${otherPalette()}"] img`)].filter((picture) => {
    const place = picture.closest(".film")?.getBoundingClientRect();
    return place && place.bottom > 0 && place.top < window.innerHeight;
  });
  return Promise.allSettled(
    pictures.map((picture) => {
      picture.loading = "eager";
      return picture.decode();
    }),
  );
}

/**
 * Switches between the dark and light palettes. The first view follows the system setting
 * (CSS media query); the choice lasts for the visit, like the reference design. Where the browser
 * can, the two palettes cross-fade; the icon that appears fades in (CSS, on [data-switched]).
 * The switch waits a moment for the pictures, so that it does not show an empty place. They are
 * fetched as soon as the pointer or the focus reaches the button.
 */
export function ThemeToggle() {
  async function toggle({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    const next = otherPalette();
    await Promise.race([fetchPictures(), new Promise((resolve) => setTimeout(resolve, 600))]);
    const apply = () => {
      document.documentElement.dataset.theme = next;
    };
    currentTarget.dataset.switched = "";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still && typeof document.startViewTransition === "function") document.startViewTransition(apply);
    else apply();
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle} onPointerEnter={fetchPictures} onFocus={fetchPictures} aria-label="Toggle light and dark mode" data-print="hide">
      <svg className="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
      <svg className="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    </button>
  );
}
