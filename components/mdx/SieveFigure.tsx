import { Sieve } from "@/components/Sieve/Sieve";

/** One run of the engine as a unit chart, inside its case study. */
export function SieveFigure({ project }: { project: string }) {
  return (
    <div className="case-wide case-sieve">
      <Sieve slug={project} />
    </div>
  );
}
