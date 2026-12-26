import type { FilmLabel } from "@/components/Film/Film";
import { getSieve } from "@/lib/content";
import { countWord } from "@/lib/format";

/** What the picture of the first screen shows, and its three labels. All numbers come from the run in content/projects.json. */
export function getRun(): { alt: string; labels: FilmLabel[] } {
  const { input, rejected, order, passed } = getSieve("personal-gtm-engine");
  const out = rejected.reduce((sum, { count }) => sum + count, 0);
  return {
    alt: `The last two of ${countWord(order.rules.length)} plates, one plate per rule. The cubes on them are companies that a rule rejected, ${out} of ${input.value} in this run. Below them, the ${passed.value} companies that passed are green cubes on a small plate, and under it hangs an amber ring that stands for my review.`,
    labels: [
      { at: "rejected", value: `${out} of ${input.value}`, text: "rejected by rules", below: true },
      { at: "passed", value: String(passed.value), text: passed.label, tone: "pass" },
      { at: "review", value: "My review", text: "before anything is sent", tone: "human" },
    ],
  };
}
