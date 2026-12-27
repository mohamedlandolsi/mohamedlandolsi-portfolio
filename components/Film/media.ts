/* What this browser and its reader ask for. */

const matches = (query: string) => window.matchMedia(query).matches;

/** No film for readers who want less motion or less data. */
export function mayMove(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !matches("(prefers-reduced-motion: reduce)") && !connection?.saveData;
}

export function getPalette(): "dark" | "light" {
  const { theme } = document.documentElement.dataset;
  return theme === "light" || (!theme && matches("(prefers-color-scheme: light)")) ? "light" : "dark";
}

/** Calls back when the palette or one of these media queries changes. The answer ends it. */
export function onMediaChange(queries: string[], listener: () => void): () => void {
  const lists = ["(prefers-color-scheme: light)", "(prefers-reduced-motion: reduce)", ...queries].map((query) => window.matchMedia(query));
  const palette = new MutationObserver(listener);
  palette.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  for (const list of lists) list.addEventListener("change", listener);
  return () => {
    palette.disconnect();
    for (const list of lists) list.removeEventListener("change", listener);
  };
}
