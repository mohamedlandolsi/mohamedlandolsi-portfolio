"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { getDepth, getStartDepth, onDepth } from "@/components/CaseStudy/depth";
import { Segmented } from "@/components/Filters/Segmented";
import { useHash } from "@/components/Filters/useHash";

/** What the filters need to know of a row. Its text stays in the page. */
export interface RowFacts {
  id: string;
  grade: string;
  bold: boolean;
  topic: string;
}

interface Props {
  rows: RowFacts[];
  grades: { value: string; label: string }[];
  topics: string[];
  /** How many rows stand there before the reader asks for more. */
  first: number;
  /** The rows, from the server: one list item for each, in the order of `rows`. */
  children: ReactNode;
}

const ALL = "all";
const NONE = { query: "", grade: ALL, type: ALL, topic: ALL };
type Filters = typeof NONE;

const itemOf = (id: string) => document.getElementById(id)?.closest("li") ?? null;
/** What the search looks through: the parts of a row marked with data-search, and its ID. */
const searchText = (item: Element, id: string) =>
  [id, ...Array.from(item.querySelectorAll("[data-search]"), ({ textContent }) => textContent)].join(" ").toLowerCase();

/**
 * Search and filters for the predictions. All rows are in the HTML from the server, so the list reads without
 * JavaScript; this only hides some of them. A link to a row, as #P004, shows, opens and focuses it.
 */
export function PredictionList({ rows, grades, topics, first, children }: Props) {
  const searchId = useId();
  const topicId = useId();
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState(NONE);
  /** The rows the search found, or null without one. */
  const [found, setFound] = useState<string[] | null>(null);
  const [more, setMore] = useState(false);
  const [visit, setVisit] = useState(0);
  const depth = useSyncExternalStore(onDepth, getDepth, getStartDepth);
  const hash = useHash();

  const matches = ({ id, grade, bold, topic }: RowFacts) =>
    (filters.grade === ALL || filters.grade === grade) &&
    (filters.type === ALL || (filters.type === "bold") === bold) &&
    (filters.topic === ALL || filters.topic === topic) &&
    (!found || found.includes(id));

  const clear = () => {
    setFilters(NONE);
    setFound(null);
  };

  // A link to a row wins over the filters and the short list, also when it is followed a second time.
  const target = rows.find(({ id }) => id === hash);
  const [handled, setHandled] = useState("");
  const arrival = `${hash} ${visit}`;
  if (arrival !== handled) {
    setHandled(arrival);
    if (target) {
      if (!matches(target)) clear();
      if (rows.indexOf(target) >= first) setMore(true);
    }
  }

  const isFiltered = found !== null || filters.grade !== ALL || filters.type !== ALL || filters.topic !== ALL;
  const isShort = !isFiltered && !more && depth < 3;
  const matching = rows.filter(matches);
  const shown = isShort ? matching.slice(0, first) : matching;
  const shownIds = shown.map(({ id }) => id).join(" ");

  useLayoutEffect(() => {
    const ids = shownIds.split(" ");
    for (const { id } of rows) {
      const item = itemOf(id);
      if (ids.includes(id)) item?.removeAttribute("hidden");
      // The browser's own search still finds a row that only waits for the button.
      else item?.setAttribute("hidden", isShort ? "until-found" : "");
    }
    if (list.current) list.current.dataset.ready = "";
  }, [rows, shownIds, isShort]);

  useEffect(() => {
    const element = list.current;
    const showAll = () => setMore(true);
    const again = ({ target: clicked }: MouseEvent) => {
      const link = clicked instanceof Element && clicked.closest<HTMLAnchorElement>('a[href^="#"]');
      if (link && link.hash === location.hash) setVisit((count) => count + 1);
    };
    element?.addEventListener("beforematch", showAll);
    document.addEventListener("click", again);
    return () => {
      element?.removeEventListener("beforematch", showAll);
      document.removeEventListener("click", again);
    };
  }, []);

  const targetId = target?.id;
  useEffect(() => {
    if (!targetId) return;
    const row = document.getElementById(targetId);
    if (!(row instanceof HTMLDetailsElement)) return;
    // Opened by a link, not by the reader: no height transition.
    row.dataset.instant = "";
    row.open = true;
    row.scrollIntoView({ block: "start" });
    row.focus({ preventScroll: true });
    const timer = setTimeout(() => delete row.dataset.instant, 120);
    return () => clearTimeout(timer);
  }, [targetId, visit]);

  function find(query: string) {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    setFilters({ ...filters, query });
    setFound(
      terms.length === 0
        ? null
        : rows.flatMap(({ id }) => {
            const item = itemOf(id);
            const text = item ? searchText(item, id) : "";
            return terms.every((term) => text.includes(term)) ? [id] : [];
          }),
    );
  }

  const choose = (name: keyof Filters) => (value: string) => setFilters({ ...filters, [name]: value });

  function showRest() {
    setMore(true);
    // The rows are shown before the browser paints again.
    requestAnimationFrame(() => itemOf(rows[first].id)?.querySelector("summary")?.focus());
  }

  return (
    <div ref={list} className="case-figure sc-list">
      <form role="search" aria-label="Predictions" className="sc-tools" onSubmit={(event) => event.preventDefault()}>
        <div className="sc-fields">
          <div>
            <label htmlFor={searchId} className="spec-label block">
              Search
            </label>
            <input
              ref={search}
              id={searchId}
              type="search"
              className="tool-input"
              value={filters.query}
              onChange={(event) => find(event.target.value)}
              placeholder="Prediction, topic or proof"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <div>
            <label htmlFor={topicId} className="spec-label block">
              Topic
            </label>
            <span className="tool-select">
              <select id={topicId} className="tool-input" value={filters.topic} onChange={(event) => choose("topic")(event.target.value)}>
                <option value={ALL}>All topics</option>
                {topics.map((topic) => (
                  <option key={topic}>{topic}</option>
                ))}
              </select>
            </span>
          </div>
        </div>
        <div className="tool-filters">
          <Segmented legend="Grade" name="grade" value={filters.grade} onChange={choose("grade")} options={[{ value: ALL, label: "All" }, ...grades]} />
          <Segmented
            legend="Type"
            name="type"
            value={filters.type}
            onChange={choose("type")}
            options={[
              { value: ALL, label: "All" },
              { value: "bold", label: "Bold" },
              { value: "safe", label: "Safe" },
            ]}
          />
        </div>
        <p role="status" className="sc-count">
          Showing {shown.length} of {rows.length}
        </p>
      </form>
      {children}
      {isShort && (
        <button type="button" className="button" onClick={showRest}>
          Show the other {rows.length - first}
        </button>
      )}
      {shown.length === 0 && (
        <div className="panel sc-empty">
          <p>No prediction matches these filters.</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              clear();
              search.current?.focus();
            }}
          >
            Clear search and filters
          </button>
        </div>
      )}
    </div>
  );
}
