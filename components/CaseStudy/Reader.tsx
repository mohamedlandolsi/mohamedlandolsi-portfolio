"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type ToggleEvent } from "react";
import { clearDepth, getDepth, getFirstDepth, getStartDepth, keepChosenDepth, onDepth, setDepth, type Depth, type PartLink } from "./depth";

const CHOICES: { depth: Depth; label: string; short: string }[] = [
  { depth: 1, label: "1 minute", short: "1 min" },
  { depth: 2, label: "5 minutes", short: "5 min" },
  { depth: 3, label: "Everything", short: "All" },
];

const topOf = (element: Element) => element.getBoundingClientRect().top;
/** The height at which a reader reads: the section that has passed it is the one the list marks. */
const lineUnder = (bar: Element) => bar.getBoundingClientRect().bottom + window.innerHeight * 0.25;
const depthOf = (element: Element) => Number(element.closest<HTMLElement>("[data-from]")?.dataset.from ?? 1) as Depth;

/** Shows the blocks of a depth. The browser's own search still finds the others, and opens them (`beforematch`). */
function show(text: HTMLElement, depth: Depth): void {
  for (const block of text.querySelectorAll<HTMLElement>("[data-from]")) {
    if (Number(block.dataset.from) <= depth || block.hasAttribute("data-shown")) block.removeAttribute("hidden");
    else block.setAttribute("hidden", "until-found");
  }
  for (const story of text.querySelectorAll<HTMLDetailsElement>(".case-story:not([data-closed])")) story.open = depth === 3;
  text.dataset.ready = "";
  setDepth(depth);
}

/** Changes the depth and keeps the part being read where it is. One that is gone or ends above `line` now is shown from its start. */
function showInPlace(text: HTMLElement, depth: Depth, line: number): void {
  const isShown = (part: Element) => !part.hasAttribute("hidden");
  const passed = [...text.children].filter((part) => isShown(part) && topOf(part) <= line);
  const reading = passed.at(-1);
  const before = reading ? topOf(reading) : 0;
  const { style } = document.documentElement;
  style.overflowAnchor = "none";
  show(text, depth);
  const kept = passed.findLast(isShown);
  if (reading && kept) {
    if (kept === reading) window.scrollBy({ top: topOf(reading) - before, behavior: "instant" });
    if (kept !== reading || kept.getBoundingClientRect().bottom < line) kept.scrollIntoView({ behavior: "instant" });
  }
  requestAnimationFrame(() => (style.overflowAnchor = ""));
}

/** Shows the stories a list keeps back, and goes to the first of them. */
function showRest(button: HTMLButtonElement): void {
  const rest = button.closest(".case-stories")?.querySelectorAll<HTMLElement>("[data-from]") ?? [];
  for (const block of rest) {
    block.dataset.shown = "";
    block.removeAttribute("hidden");
  }
  button.hidden = true;
  rest[0]?.querySelector("summary")?.focus();
}

interface Props {
  slug: string;
  parts: PartLink[];
  /** The text, from the server. */
  children: ReactNode;
}

/**
 * The part of a case study that needs the browser: the question how much time the reader has, the list of
 * sections, and what follows from both. The text itself comes from the server and shows without any of this.
 */
export function Reader({ slug, parts, children }: Props) {
  const bar = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const depth = useSyncExternalStore(onDepth, getDepth, getStartDepth);
  const [current, setCurrent] = useState("");
  const listId = `sections-${slug}`;
  const questionId = `time-${slug}`;

  // Before the page is painted, and before Next.js goes to the place a link names.
  useLayoutEffect(() => {
    const text = body.current;
    const article = text?.closest("article");
    if (!text || !article) return;

    // Next.js keeps the page a reader left in the document, and every case study has some of the same ids.
    // So a place is looked up in this text, not in the document.
    const find = (hash: string) => (hash.length > 1 ? text.querySelector<HTMLElement>(`#${CSS.escape(decodeURIComponent(hash.slice(1)))}`) : null);
    const isFirst = (target: HTMLElement) => document.getElementById(target.id) === target;
    const open = (target: Element) => {
      if (depthOf(target) > getDepth()) show(text, depthOf(target));
    };

    const start = find(location.hash);
    show(text, Math.max(getFirstDepth(), start ? depthOf(start) : 1) as Depth);
    const frame = start && !isFirst(start) ? requestAnimationFrame(() => start.scrollIntoView()) : 0;

    const controller = new AbortController();
    const options = { signal: controller.signal };
    text.addEventListener("beforematch", (event) => open(event.target as Element), options);
    window.addEventListener(
      "hashchange",
      () => {
        const target = find(location.hash);
        if (!target || depthOf(target) <= getDepth()) return;
        open(target);
        target.scrollIntoView();
      },
      options,
    );
    article.addEventListener(
      "click",
      (event) => {
        const { target } = event;
        if (!(target instanceof Element) || event.defaultPrevented) return;
        const more = target.closest<HTMLButtonElement>("button[data-show-rest]");
        if (more) showRest(more);
        const link = target.closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (list.current?.matches(":popover-open")) list.current.hidePopover();
        const place = find(link.hash);
        if (!place) return;
        // The browser follows the link after this, and finds the place open.
        open(place);
        if (isFirst(place)) return;
        event.preventDefault();
        window.history.pushState(null, "", link.hash);
        place.scrollIntoView();
      },
      options,
    );
    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
      clearDepth();
    };
  }, []);

  // Which section is being read.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!bar.current || !body.current) return;
      const line = lineUnder(bar.current);
      const sections = [...body.current.querySelectorAll<HTMLElement>(":scope > section:not([hidden])")];
      const isAtEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setCurrent((isAtEnd ? sections.at(-1) : sections.findLast((section) => topOf(section) <= line))?.id ?? "");
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [depth]);

  /** Between a phone and a wide screen the list hangs under the bar, wherever the bar is (case.css). */
  function placeList({ newState, currentTarget }: ToggleEvent<HTMLElement>) {
    if (newState === "open" && bar.current) currentTarget.style.setProperty("--under-bar", `${Math.round(bar.current.getBoundingClientRect().bottom)}px`);
  }

  function choose(next: Depth) {
    keepChosenDepth(next);
    if (body.current && bar.current) showInPlace(body.current, next, lineUnder(bar.current));
  }

  return (
    <>
      <p className="case-ask" aria-hidden="true">
        How much time do you have?
      </p>
      <div ref={bar} className="case-bar">
        <div className="case-times" role="radiogroup" aria-labelledby={questionId}>
          <span id={questionId}>How much time do you have?</span>
          {CHOICES.map(({ depth: choice, label, short }) => (
            <label key={choice} className="case-time" data-time={choice}>
              <input type="radio" name={`depth-${slug}`} checked={depth === choice} onChange={() => choose(choice)} />
              <span className="case-long">{label}</span>
              <span className="case-short">{short}</span>
            </label>
          ))}
        </div>
        <button type="button" className="case-sections" popoverTarget={listId}>
          <span className="sr-only">Sections, now at: </span>
          <span className="case-now">{parts.find(({ id }) => id === current)?.name ?? "Sections"}</span>
        </button>
        <span className="case-line" aria-hidden="true" />
      </div>
      <div className="case-columns">
        <nav ref={list} id={listId} popover="auto" onBeforeToggle={placeList} className="case-list" aria-label="Sections of this page">
          <ol>
            {parts.map(({ id, name, from }) => (
              <li key={id} data-from={from === 1 ? undefined : from}>
                <a href={`#${id}`} aria-current={id === current ? "location" : undefined}>
                  {name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div ref={body} className="case-text">
          {children}
        </div>
      </div>
    </>
  );
}
