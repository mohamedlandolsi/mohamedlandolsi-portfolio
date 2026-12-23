import { getProjects } from "@/lib/content";

export interface ToolUse {
  name: string;
  /** One entry per project, in the order of getProjects(). */
  used: boolean[];
}

/** Tools named in more than one way in the stacks of content/projects.json, and the line they share. */
const LINES: Record<string, string[]> = {
  n8n: ["n8n"],
  Clay: ["Clay"],
  HubSpot: ["HubSpot", "HubSpot (import file)"],
  Apify: ["Apify", "Apify (Google Maps)"],
  Tavily: ["Tavily"],
  "Groq and Gemini": ["Groq", "Gemini"],
  "Postgres (Neon, Supabase)": ["Neon Postgres", "Supabase"],
  "Next.js on Vercel": ["Next.js", "Vercel"],
  "Python and FastAPI": ["Python", "FastAPI"],
  "Redis and ARQ workers": ["Redis", "ARQ"],
  "Google Sheets": ["Google Sheets"],
  "Slack and Discord alerts": ["Slack", "Discord (alerts)"],
};

/** Which project uses which tool, read from the stack of every project. */
export function getToolUse(): ToolUse[] {
  // Some names hold a no-break space so they do not wrap in a list.
  const stacks = getProjects().map(({ stack }) => stack.map((item) => item.replaceAll("\u00a0", " ")));
  return Object.entries(LINES).map(([name, items]) => {
    const used = stacks.map((stack) => stack.some((item) => items.includes(item)));
    if (!used.includes(true)) throw new Error(`No project uses "${name}" any more (lib/tools.ts, content/projects.json)`);
    return { name, used };
  });
}
