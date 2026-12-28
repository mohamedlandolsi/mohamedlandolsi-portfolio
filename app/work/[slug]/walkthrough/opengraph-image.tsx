import { getCaseStudyMeta } from "@/lib/case-studies";
import { getProfile, getProject } from "@/lib/content";
import { ogCard, ogContentType, ogSize } from "@/lib/og";
import { getVideo, getVideoSlugs } from "@/lib/videos";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = `The walkthrough's title and a short summary beside the project's model, with ${getProfile().name}'s name.`;

export function generateStaticParams() {
  return getVideoSlugs()
    .filter((slug) => getCaseStudyMeta(slug))
    .map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const video = getVideo(slug);
  const model = getProject(slug).cover?.model;
  return ogCard({
    kind: "Narrated walkthrough",
    title: getCaseStudyMeta(slug)?.title ?? video.title,
    text: video.description,
    picture: model ? { model } : undefined,
  });
}
