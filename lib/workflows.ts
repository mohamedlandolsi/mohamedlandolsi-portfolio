import jobRadar from "@/content/workflows/job-radar.json";
import personalGtmEngine from "@/content/workflows/personal-gtm-engine.json";

/** A public n8n workflow, reduced to its nodes and links by scripts/extract-workflow.mjs. */
export interface Workflow {
  /** The export it was read from, in the project's public repository. */
  source: string;
  /** Names of the node that ends the main path, and of the one on the way that stands out. */
  end: string;
  lit: string;
  /** Whether my review follows the end of the main path. */
  review: boolean;
  stages: { id: number; title: string }[];
  /** `type` is the n8n node type without its package, x and y the place on the canvas. */
  nodes: { name: string; type: string; stage: number; x: number; y: number }[];
  /** Pairs of node indexes. */
  links: [from: number, to: number][];
}

const workflows: Record<string, unknown> = {
  "personal-gtm-engine": personalGtmEngine,
  "job-radar": jobRadar,
};

export function getWorkflow(slug: string): Workflow {
  const workflow = workflows[slug];
  if (!workflow) throw new Error(`Project "${slug}" has no workflow (content/workflows/)`);
  return workflow as Workflow;
}
