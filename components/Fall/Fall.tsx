import { Film, getFilm, movesOf } from "@/components/Film/Film";
import { InlineScript } from "@/components/InlineScript/InlineScript";
import { getRules } from "@/components/mdx/RuleChart";
import { getSieve } from "@/lib/content";
import { TALL } from "./layout";
import { Scene } from "./Scene";
import "./fall.css";

/** How far the reader has come when each step starts: its plate begins to fill the picture there (`fallCamera` in scripts/film/shots.mjs). */
const STARTS = [0, 0.08, 0.215, 0.34, 0.465, 0.585, 0.71, 0.853];

/**
 * Runs while the page is parsed. The scene is several screens high, so whether it runs has to be known before the first paint:
 * otherwise a link to a place below it would miss that place.
 */
const SCRIPT = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(navigator.connection&&navigator.connection.saveData))document.documentElement.dataset.scene=""`;

interface Props {
  project: string;
  /** The id of the chart below, which has the same numbers. */
  chart: string;
}

/**
 * One real run, seen by the companies that pass (ADR P-23). The reader scrolls, and the camera falls with them through the rules
 * to my review. Without motion it is one picture. The numbers are those of the chart below it, in the same order.
 */
export function Fall({ project, chart }: Props) {
  const { input, passed } = getSieve(project);
  const reels = movesOf(getFilm("fall"), "reel");
  if (!reels) throw new Error('The film "fall" has no reel. Run: npm run film -- fall');
  const steps = [
    { value: input.value, text: input.label },
    ...getRules(project).map(({ count, short }) => ({ value: count, text: `rejected: ${short}` })),
    { value: passed.value, text: passed.label, tone: "pass" },
    { value: "My review", text: "before anything is sent", tone: "human" },
  ];
  if (steps.length !== STARTS.length) throw new Error(`The fall shows ${STARTS.length} steps, and the run of "${project}" has ${steps.length}`);
  return (
    <>
      <InlineScript html={SCRIPT} />
      <Scene
        reels={reels}
        picture={
          <Film
            film="fall"
            narrowIn={TALL}
            alt="One run of the engine, seen from above. The companies that will pass every rule fall as lit cubes through the hole in a plate. The companies that this rule rejects lie around it, unlit."
          />
        }
      >
        <a className="fall-skip link" href={`#${chart}`}>
          Skip to the chart
        </a>
        <ol className="fall-steps">
          {steps.map(({ value, text, tone }, index) => (
            <li key={text} className="fall-step" data-start={STARTS[index]} data-tone={tone} data-now={index === 0 ? "" : undefined}>
              <b>{value}</b> {text}
            </li>
          ))}
        </ol>
      </Scene>
    </>
  );
}
