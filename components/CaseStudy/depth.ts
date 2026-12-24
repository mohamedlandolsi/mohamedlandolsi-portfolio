/** How much of a case study is shown: the short version, the main points, or everything. */
export type Depth = 1 | 2 | 3;

/** A part of a case study, for the list of sections. */
export interface PartLink {
  id: string;
  name: string;
  /** The first depth that shows it. */
  from: Depth;
}

/* The depth stands on <html> while a case study is on the screen, so the styles know it before the first
   paint. The one a reader chose is kept for the visit. */

const KEY = "reading-depth";
const START: Depth = 2;
const listeners = new Set<() => void>();

const toDepth = (value: string | null | undefined): Depth => (value === "1" ? 1 : value === "3" ? 3 : START);

/**
 * Runs while the page is parsed, before the text of the case study. A link to a place that the chosen depth
 * hides opens that depth. A link to a piece of text, as search engines make them, opens everything: the browser
 * looks for the text before the page is interactive. Without scripts there is no depth, and everything shows.
 */
export function depthScript(depths: Record<string, Depth>): string {
  return `(function(){var d=0,e=performance.getEntriesByType("navigation")[0];try{d=+sessionStorage.getItem("${KEY}")}catch(x){}document.documentElement.dataset.depth=Math.max(d||${START},e&&e.name.indexOf(":~:text=")>0?3:${JSON.stringify(depths)}[location.hash.slice(1)]||1)})()`;
}

export function onDepth(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getDepth = (): Depth => toDepth(document.documentElement.dataset.depth);
export const getStartDepth = (): Depth => START;

export function setDepth(depth: Depth): void {
  document.documentElement.dataset.depth = String(depth);
  for (const listener of listeners) listener();
}

/** The case study leaves the screen. */
export function clearDepth(): void {
  delete document.documentElement.dataset.depth;
}

/** What a page starts with: what the script above has set, or on a page that Next.js opened the depth chosen before. */
export function getFirstDepth(): Depth {
  const { depth } = document.documentElement.dataset;
  if (depth) return toDepth(depth);
  try {
    return toDepth(sessionStorage.getItem(KEY));
  } catch {
    return START; // The browser keeps nothing for this site.
  }
}

export function keepChosenDepth(depth: Depth): void {
  try {
    sessionStorage.setItem(KEY, String(depth));
  } catch {
    // It still holds for this page.
  }
}
