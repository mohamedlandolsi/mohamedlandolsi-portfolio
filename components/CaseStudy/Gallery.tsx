import { Screenshot } from "@/components/mdx/Screenshot";

/** Screenshots side by side. Each opens at its full size. The one named by `near` shows its upper left part only. */
export function Gallery({ project, ids, near }: { project: string; ids: string; near?: string }) {
  return (
    <div className="case-gallery">
      {ids.split(",").map((id) => (
        <Screenshot key={id} project={project} id={id} near={id === near} />
      ))}
    </div>
  );
}
