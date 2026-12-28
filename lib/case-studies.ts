import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Depth, PartLink } from "@/components/CaseStudy/depth";
import { fillClaims } from "@/lib/content";
import { getScorecard } from "@/lib/scorecard";

// Frontmatter of content/case-studies/*.mdx, read at build time. A draft case study builds
// (noindex) but is never linked and never listed in the sitemap.

export type CaseStudyStatus = "draft" | "published";

export interface CaseStudyMeta {
  slug: string;
  title: string;
  /** The page title in search results and tabs, more specific than the project name. */
  pageTitle: string;
  summary: string;
  status: CaseStudyStatus;
  /** ISO dates ("2026-10-08") of the first publication and the last change, when the file states them. */
  published?: string;
  updated?: string;
}

const DIR = join(process.cwd(), "content", "case-studies");

function readSource(slug: string): string | null {
  const path = join(DIR, `${slug}.mdx`);
  return existsSync(path) ? readFileSync(path, "utf8").replaceAll("\r\n", "\n") : null;
}

export function getCaseStudyMeta(slug: string): CaseStudyMeta | null {
  const source = readSource(slug);
  if (source === null) return null;
  const block = source.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
  const field = (key: string) => fillClaims(block.match(new RegExp(`^${key}:\\s*(.*)$`, "m"))?.[1]?.trim() ?? "");
  const status = field("status");
  if (status !== "draft" && status !== "published") {
    throw new Error(`content/case-studies/${slug}.mdx: status must be draft or published, found "${status}"`);
  }
  const title = field("title");
  return {
    slug,
    title,
    pageTitle: field("page_title") || title,
    summary: field("summary"),
    status,
    published: field("published") || undefined,
    updated: field("updated") || undefined,
  };
}

export function isPublished(slug: string): boolean {
  return getCaseStudyMeta(slug)?.status === "published";
}

const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

/**
 * The parts of a case study, read from its tags: their names for the list of sections, and for every place
 * a link can point at the first depth that shows it.
 */
export function getCaseStudyParts(slug: string): { parts: PartLink[]; depths: Record<string, Depth> } {
  const parts: PartLink[] = [];
  const depths: Record<string, Depth> = {};
  let part: PartLink | undefined;
  for (const [tag, kind] of (readSource(slug) ?? "").matchAll(/<(Part|Full|Video|Predictions)\b[^>]*>/g)) {
    if (kind === "Predictions") {
      for (const row of getScorecard().predictions) depths[row.id] = part?.from ?? 1;
      continue;
    }
    const id = kind === "Video" ? "walkthrough" : attribute(tag, "id");
    if (kind === "Part") {
      const name = attribute(tag, "name");
      if (!id || !name) throw new Error(`content/case-studies/${slug}.mdx: a part needs an id and a name: ${tag}`);
      part = { id, name, from: Number(attribute(tag, "from") ?? 2) as Depth };
      parts.push(part);
    }
    if (!id) continue;
    if (depths[id]) throw new Error(`content/case-studies/${slug}.mdx: two places share the id "${id}"`);
    depths[id] = kind === "Full" ? 3 : (part?.from ?? 1);
  }
  return { parts, depths };
}
