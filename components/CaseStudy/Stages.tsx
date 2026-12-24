import { Model } from "@/components/Model/Model";
import type { FigureName } from "@/components/Model/figures";
import { getWorkflow } from "@/lib/workflows";
import { BuiltWith } from "./ProjectSetup";
import { StageLink } from "./StageLink";

interface Props {
  project: string;
  figure: FigureName;
  /** One sentence per stage, in the order of the workflow file. */
  texts: string[];
  /** The step after the last stage, if a person decides there. */
  review?: string;
  /** The stage that is open at first. */
  open: number;
}

/** The real workflow in 3D beside its stages. A stage chosen in the list comes forward on the model, and the other way round. */
export function Stages({ project, figure, texts, review, open }: Props) {
  const { stages, review: hasReview } = getWorkflow(project);
  if (texts.length !== stages.length || Boolean(review) !== hasReview) {
    throw new Error(`The case study of "${project}" describes ${texts.length} stages, but its workflow has ${stages.length} (content/workflows/)`);
  }
  const name = `stages-${project}`;
  return (
    <>
      <StageLink>
        <div className="case-model">
          <Model figure={figure} replay />
          <p className="case-shapes">
            <span>Cylinder: a store</span> <span>Block: code or a request</span> <span>Diamond: a branch, filter or merge</span> <span>Dome: a trigger</span>
          </p>
        </div>
        <div className="case-stages">
          {stages.map(({ id, title }, index) => (
            <details key={id} name={name} data-part={`stage${id}`} open={id === open}>
              <summary>
                <b>{id}</b> <span>{title}</span>
              </summary>
              <p>{texts[index]}</p>
            </details>
          ))}
          {review && (
            <details name={name} data-part="review">
              <summary>
                <b aria-hidden="true" /> <span>My review</span>
              </summary>
              <p>{review}</p>
            </details>
          )}
        </div>
      </StageLink>
      <BuiltWith slug={project} />
    </>
  );
}
