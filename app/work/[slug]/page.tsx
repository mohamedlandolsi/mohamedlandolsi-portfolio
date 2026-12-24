import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/CaseStudy/CaseStudy";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import { ProjectFacts } from "@/components/mdx/ProjectFacts";
import { getCaseStudyMeta } from "@/lib/case-studies";
import { getProject, getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { caseStudyGraph } from "@/lib/structured-data";
import "./case-study.css";

// Every case study file is prerendered. Any other slug reaches notFound() below.
export function generateStaticParams() {
  return getProjects()
    .filter((project) => getCaseStudyMeta(project.slug))
    .map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const meta = getCaseStudyMeta(slug);
  if (!meta) return {};
  return pageMetadata({
    title: meta.pageTitle,
    description: getProject(slug).one_liner,
    path: `/work/${slug}`,
    // Drafts build so they can be reviewed, but are never indexed or linked.
    noindex: meta.status === "draft",
    article: { published: meta.published, updated: meta.updated },
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const meta = getCaseStudyMeta(slug);
  if (!meta) notFound();
  const project = getProject(slug);
  const { default: Body } = await import(`@/content/case-studies/${slug}.mdx`);

  // Written in parts (ADR P-18). The others follow in phase 20.
  if (project.cover) {
    return (
      <article className="shell shell-wide case">
        <JsonLd graph={caseStudyGraph(meta, project)} />
        <CaseStudy slug={slug} title={meta.title}>
          <Body />
        </CaseStudy>
      </article>
    );
  }

  return (
    <article className="shell">
      <JsonLd graph={caseStudyGraph(meta, project)} />
      <header className="hero">
        <h1 className="type-h1 max-w-[18em] text-balance">{meta.title}</h1>
        <p className="thesis">{project.one_liner}</p>
        <div className="mt-10">
          <ProjectFacts slug={slug} />
        </div>
      </header>
      <div className="case-body">
        <Body />
      </div>
    </article>
  );
}
