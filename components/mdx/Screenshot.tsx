import Image from "next/image";
import { getScreenshot } from "@/lib/screenshots";

/**
 * A redacted screenshot from content/projects.json. The file is small and served as it is, so its text stays
 * sharp. A click shows it at full size (components/CaseStudy/Zoom.tsx). The first sentence of the caption
 * says what it is, the rest belongs to the full text.
 */
export function Screenshot({ project, id, near = false }: { project: string; id: string; near?: boolean }) {
  const { file, alt, caption, width, height } = getScreenshot(project, id);
  const end = caption.indexOf(". ") + 1;
  const [name, rest] = end > 0 ? [caption.slice(0, end), caption.slice(end + 1)] : [caption, ""];
  return (
    // A picture is never shown wider than the file itself: an upscaled screenshot looks soft.
    <figure className="panel shot" data-tall={height > width || undefined} data-near={near || undefined} style={{ maxWidth: width + 2 }}>
      <a href={file} data-zoom="">
        <Image src={file} alt={alt} width={width} height={height} unoptimized />
      </a>
      <figcaption className="diagram-caption">
        <p>{name}</p>
        {rest && (
          <div data-from="3">
            <p>{rest}</p>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
