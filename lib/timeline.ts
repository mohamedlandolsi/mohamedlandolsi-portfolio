import { getExperience, getProjects } from "@/lib/content";
import { MONTHS, withoutNote } from "@/lib/format";

/** A stretch of work. Months are written "2026-09"; without an end it still runs. */
export interface Stretch {
  name: string;
  note: string;
  start: string;
  end: string | null;
}

export interface StretchGroup {
  name: string;
  rows: Stretch[];
}

const MONTH = `(${MONTHS.join("|")})`;
const PERIOD = new RegExp(`^${MONTH}(?: (\\d{4}))?(?: to (?:${MONTH} (\\d{4})|(present)))?$`);

/** "September to December 2026", "September 2026 to present" or "November 2026" as months. Anything else fails the build. */
export function parsePeriod(period: string): Pick<Stretch, "start" | "end"> {
  const [, first, firstYear, last, lastYear, present] = period.match(PERIOD) ?? [];
  const year = firstYear ?? lastYear;
  if (!first || !year) throw new Error(`Cannot read the period "${period}" (content/projects.json)`);
  const iso = (month: string, of: string) => `${of}-${String(MONTHS.indexOf(month) + 1).padStart(2, "0")}`;
  const start = iso(first, year);
  return { start, end: present ? null : last ? iso(last, lastYear) : start };
}

/** Jobs, then own projects. What still runs or ended last comes first, and of two that ended together the longer one. A project from a job stands under the job. */
export function getTimeline(): StretchGroup[] {
  const experience = getExperience().filter((job) => job.show_on_home !== false);
  const jobs = experience.map(({ company, title, start, end }) => ({ name: company, note: title, start, end }));
  const projects = getProjects()
    .filter(({ slug }) => !experience.some((job) => job.case_study === slug))
    .map(({ title, home, role, period }) => ({ name: withoutNote(title), note: home.note ?? role, ...parsePeriod(period) }));
  const still = "9999";
  const latestFirst = (a: Stretch, b: Stretch) => (b.end ?? still).localeCompare(a.end ?? still) || a.start.localeCompare(b.start);
  return [
    { name: "Experience", rows: jobs.toSorted(latestFirst) },
    { name: "Projects", rows: projects.toSorted(latestFirst) },
  ];
}
