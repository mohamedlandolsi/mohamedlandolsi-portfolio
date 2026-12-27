import Link from "next/link";
import { Fact } from "@/components/Fact/Fact";
import type { FigureName } from "@/components/Model/figures";
import { Model } from "@/components/Model/Model";
import { OPENS_PROJECT, ProjectPicture } from "@/components/ProjectPicture/ProjectPicture";
import { isPublished } from "@/lib/case-studies";
import { getProjects, type Project } from "@/lib/content";
import { countWord, upperFirst } from "@/lib/format";
import "./work.css";

/** The model that stands for each project. */
const MODELS: Record<string, FigureName> = {
  "personal-gtm-engine": "engine-map",
  "job-radar": "radar",
  wavess: "platform",
  "signal-machine": "signals",
  "pharmacy-lead-table": "leads",
};

/** One project: what it does in a sentence, its model, the numbers that are not in the model, and the way to the case study. */
function Entry({ project: { slug, title, home }, className }: { project: Project; className: string }) {
  return (
    <article className={className} data-tilt-area="">
      <div className="work-head">
        <h3 className="type-entry">{title}</h3>
        <p>{home.text}</p>
      </div>
      <ProjectPicture slug={slug}>
        <Model figure={MODELS[slug]} travels />
      </ProjectPicture>
      <ul className="work-facts">
        {home.numbers.map((number) => (
          <li key={number.label}>
            <Fact number={number} />
          </li>
        ))}
      </ul>
      {isPublished(slug) && (
        <p className="work-more">
          <Link href={`/work/${slug}`} className="link" transitionTypes={[OPENS_PROJECT]}>
            Read the case study<span className="sr-only">: {title}</span>
          </Link>
        </p>
      )}
    </article>
  );
}

/** Every project: the first one across the page, the others side by side. */
export function Work() {
  const projects = getProjects();
  const [lead, ...others] = projects;
  return (
    <section id="work" className="shell shell-wide chapter" aria-labelledby="work-title">
      <h2 id="work-title" className="type-chapter">
        {upperFirst(countWord(projects.length))} systems
      </h2>
      <Entry project={lead} className="work-lead" />
      <div className="work-pairs">
        {others.map((project) => (
          <Entry key={project.slug} project={project} className="work-entry" />
        ))}
      </div>
    </section>
  );
}
