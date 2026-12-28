import type { MDXComponents } from "mdx/types";
import { Brief, Numbers } from "@/components/CaseStudy/Brief";
import { Gallery } from "@/components/CaseStudy/Gallery";
import { Full, Part } from "@/components/CaseStudy/Part";
import { BuiltWith, ProjectSetup } from "@/components/CaseStudy/ProjectSetup";
import { Stages } from "@/components/CaseStudy/Stages";
import { Stories, Story } from "@/components/CaseStudy/Stories";
import { Words } from "@/components/CaseStudy/Words";
import { Fall } from "@/components/Fall/Fall";
import { Bars } from "@/components/mdx/Bars";
import { Counts } from "@/components/mdx/Counts";
import { Decision } from "@/components/mdx/Decision";
import { Diagram } from "@/components/mdx/Diagram";
import { Links } from "@/components/mdx/Links";
import { Metric } from "@/components/mdx/Metric";
import { Pairs } from "@/components/mdx/Pairs";
import { Paragraph } from "@/components/mdx/Paragraph";
import { Rows } from "@/components/mdx/Rows";
import { RuleChart, RuleList } from "@/components/mdx/RuleChart";
import { Scores } from "@/components/mdx/Scores";
import { Screenshot } from "@/components/mdx/Screenshot";
import { Shares } from "@/components/mdx/Shares";
import { Video } from "@/components/mdx/Video";
import { BoldOrSafe, GradeKey } from "@/components/Scorecard/BoldOrSafe";
import { Case, Cases } from "@/components/Scorecard/Cases";
import { Change } from "@/components/Scorecard/Change";
import { Predictions } from "@/components/Scorecard/Predictions";
import { Changes, Rounds, RoundTotals } from "@/components/Scorecard/Rounds";

const components: MDXComponents = {
  Bars,
  BoldOrSafe,
  Brief,
  BuiltWith,
  Case,
  Cases,
  Change,
  Changes,
  Counts,
  Decision,
  Diagram,
  Fall,
  Full,
  Gallery,
  GradeKey,
  Links,
  Metric,
  Numbers,
  Pairs,
  Paragraph,
  Part,
  Predictions,
  ProjectSetup,
  Rounds,
  RoundTotals,
  Rows,
  RuleChart,
  RuleList,
  Scores,
  Screenshot,
  Shares,
  Stages,
  Stories,
  Story,
  Video,
  Words,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
