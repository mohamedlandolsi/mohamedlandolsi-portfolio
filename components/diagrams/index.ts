import type { ComponentType } from "react";
import * as AgentPath from "./AgentPath";
import * as ApprovalStates from "./ApprovalStates";
import * as GtmEngine from "./GtmEngineOverview";
import * as JobRadar from "./JobRadarOverview";
import * as JobRadarRules from "./JobRadarRules";
import * as JobRadarV2 from "./JobRadarV2";
import * as PharmacyLeadTable from "./PharmacyLeadTable";
import * as PredictionScorecard from "./PredictionScorecard";
import * as SignalMachine from "./SignalMachine";
import * as WavessAccess from "./WavessAccess";
import * as Wavess from "./WavessArchitecture";
import * as WavessRouter from "./WavessLlmRouter";

export interface DiagramEntry {
  Drawing: ComponentType;
  caption?: string;
}

/** A caption says what the drawing leaves out or where it comes from. One that repeats the text above it is not needed. */
export const diagrams = {
  "agent-path": { Drawing: AgentPath.AgentPath },
  "approval-states": { Drawing: ApprovalStates.ApprovalStates, caption: ApprovalStates.caption },
  "gtm-engine-overview": { Drawing: GtmEngine.GtmEngineOverview, caption: GtmEngine.caption },
  "job-radar-overview": { Drawing: JobRadar.JobRadarOverview },
  "job-radar-rules": { Drawing: JobRadarRules.JobRadarRules },
  "job-radar-v2": { Drawing: JobRadarV2.JobRadarV2 },
  "pharmacy-lead-table": { Drawing: PharmacyLeadTable.PharmacyLeadTable },
  "prediction-scorecard": { Drawing: PredictionScorecard.PredictionScorecard },
  "signal-machine": { Drawing: SignalMachine.SignalMachine },
  "wavess-access": { Drawing: WavessAccess.WavessAccess },
  "wavess-architecture": { Drawing: Wavess.WavessArchitecture, caption: Wavess.caption },
  "wavess-llm-router": { Drawing: WavessRouter.WavessLlmRouter },
} satisfies Record<string, DiagramEntry>;

export type DiagramName = keyof typeof diagrams;
