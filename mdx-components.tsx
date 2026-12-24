import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";
import { Brief, Numbers } from "@/components/CaseStudy/Brief";
import { Gallery } from "@/components/CaseStudy/Gallery";
import { Full, Part } from "@/components/CaseStudy/Part";
import { ProjectSetup } from "@/components/CaseStudy/ProjectSetup";
import { Stages } from "@/components/CaseStudy/Stages";
import { Stories, Story } from "@/components/CaseStudy/Stories";
import { Bars } from "@/components/mdx/Bars";
import { Counts } from "@/components/mdx/Counts";
import { Decision } from "@/components/mdx/Decision";
import { Diagram } from "@/components/mdx/Diagram";
import { Links } from "@/components/mdx/Links";
import { Metric } from "@/components/mdx/Metric";
import { MetricRow } from "@/components/mdx/MetricRow";
import { Rows } from "@/components/mdx/Rows";
import { RuleChart, RuleList } from "@/components/mdx/RuleChart";
import { Scores } from "@/components/mdx/Scores";
import { Screenshot } from "@/components/mdx/Screenshot";
import { Shares } from "@/components/mdx/Shares";
import { Video } from "@/components/mdx/Video";

/** "What broke, and what I changed" becomes "what-broke-and-what-i-changed", for deep links. */
function anchor(children: ReactNode): string | undefined {
  if (typeof children !== "string") return undefined;
  return children
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const components: MDXComponents = {
  h2: ({ children, ...props }) => (
    <h2 id={anchor(children)} className="type-h2" {...props}>
      {children}
    </h2>
  ),
  h3: (props) => <h3 className="type-h3" {...props} />,
  Bars,
  Brief,
  Counts,
  Decision,
  Diagram,
  Full,
  Gallery,
  Links,
  Metric,
  MetricRow,
  Numbers,
  Part,
  // The case study page renders the facts in its margin column (mobile: above the text).
  ProjectFacts: () => null,
  ProjectSetup,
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
};

export function useMDXComponents(): MDXComponents {
  return components;
}
