import { getCaseStudyMeta } from "@/lib/case-studies";
import { getProfile, getProject, getProjects } from "@/lib/content";
import { coverPicture, ogCard, ogContentType, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = `The case study's title and a short summary beside the picture it opens with, with ${getProfile().name}'s name.`;

export function generateStaticParams() {
  return getProjects()
    .filter((project) => getCaseStudyMeta(project.slug))
    .map((project) => ({ slug: project.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  // The card has room for about 200 characters. A longer line gives way to the sentence on the cover.
  const text = project.one_liner.length <= 200 ? project.one_liner : (project.cover?.text ?? project.home.text);
  return ogCard({ kind: "Case study", title: getCaseStudyMeta(slug)?.title ?? project.title, text, picture: coverPicture(slug) });
}
