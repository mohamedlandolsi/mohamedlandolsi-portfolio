import Image from "next/image";
import type { CSSProperties } from "react";
import { getScreenshot } from "@/lib/screenshots";

/**
 * A redacted screenshot from content/projects.json. The file is small and served as it is, so its text stays
 * sharp. A click shows it at full size (components/CaseStudy/Zoom.tsx). `upto` leaves out what is below that
 * many pixels of the file until it is opened, for a long table. The first sentence of the caption
 * says what it is, the rest belongs to the full text.
 */
export function Screenshot({ project, id, near = false, upto }: { project: string; id: string; near?: boolean; upto?: number }) {
  const { file, alt, caption, bright, width, height } = getScreenshot(project, id);
  const end = caption.indexOf(". ") + 1;
  const [name, rest] = end > 0 ? [caption.slice(0, end), caption.slice(end + 1)] : [caption, ""];
  return (
    // A picture is never shown wider than the file itself: an upscaled screenshot looks soft.
    <figure
      className="shot"
      data-tall={height > width || undefined}
      data-near={near || undefined}
      data-bright={bright}
      data-upto={upto}
      style={{ maxWidth: width + 2, "--shape": upto && `${width} / ${upto}` } as CSSProperties}
    >
      <a href={file} data-zoom="">
        <Image src={file} alt={alt} width={width} height={height} unoptimized />
      </a>
      <figcaption>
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
