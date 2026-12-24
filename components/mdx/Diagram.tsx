import { diagrams, type DiagramEntry, type DiagramName } from "@/components/diagrams";
import { fillClaims } from "@/lib/content";
import "@/components/diagrams/diagrams.css";

/**
 * A redrawn diagram. It is presented as one image: the alt text is its accessible name, and a caption
 * under it says what the drawing leaves out or where it comes from.
 */
export function Diagram({ name, alt }: { name: DiagramName; alt: string }) {
  const { Drawing, caption }: DiagramEntry = diagrams[name];
  return (
    <figure className="diagram">
      <div role="img" aria-label={fillClaims(alt)}>
        <Drawing />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
