import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/CaseStudy/CaseStudy";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import { getCaseStudyMeta } from "@/lib/case-studies";
import { getProject, getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { caseStudyGraph } from "@/lib/structured-data";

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
  const { default: Body } = await import(`@/content/case-studies/${slug}.mdx`);
  return (
    <article className="shell shell-wide case">
      <JsonLd graph={caseStudyGraph(meta, getProject(slug))} />
      <CaseStudy slug={slug} title={meta.title}>
        <Body />
      </CaseStudy>
    </article>
  );
}
