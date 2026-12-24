import { ToolGrid } from "@/components/charts/ToolGrid";
import { getProjects } from "@/lib/content";
import { getToolUse } from "@/lib/tools";

export function Tools() {
  return (
    <section className="shell shell-wide chapter" aria-labelledby="tools-title">
      <h2 id="tools-title" className="type-chapter">
        Tools, by project
      </h2>
      <ToolGrid projects={getProjects().map(({ home }) => home.short_name)} tools={getToolUse()} />
    </section>
  );
}
