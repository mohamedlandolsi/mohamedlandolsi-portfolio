import type { ComponentType } from "react";
import * as AgentPath from "./AgentPath";
import * as ApprovalStates from "./ApprovalStates";
import * as GtmEngine from "./GtmEngineOverview";
import * as JobRadar from "./JobRadarOverview";
import * as JobRadarV2 from "./JobRadarV2";
import * as PharmacyLeadTable from "./PharmacyLeadTable";
import * as SignalMachine from "./SignalMachine";
import * as Wavess from "./WavessArchitecture";
import * as WavessRouter from "./WavessLlmRouter";

export const diagrams = {
  "agent-path": { Drawing: AgentPath.AgentPath, caption: AgentPath.caption },
  "approval-states": { Drawing: ApprovalStates.ApprovalStates, caption: ApprovalStates.caption },
  "gtm-engine-overview": { Drawing: GtmEngine.GtmEngineOverview, caption: GtmEngine.caption },
  "job-radar-overview": { Drawing: JobRadar.JobRadarOverview, caption: JobRadar.caption },
  "job-radar-v2": { Drawing: JobRadarV2.JobRadarV2, caption: JobRadarV2.caption },
  "pharmacy-lead-table": { Drawing: PharmacyLeadTable.PharmacyLeadTable, caption: PharmacyLeadTable.caption },
  "signal-machine": { Drawing: SignalMachine.SignalMachine, caption: SignalMachine.caption },
  "wavess-architecture": { Drawing: Wavess.WavessArchitecture, caption: Wavess.caption },
  "wavess-llm-router": { Drawing: WavessRouter.WavessLlmRouter, caption: WavessRouter.caption },
} satisfies Record<string, { Drawing: ComponentType; caption: string }>;

export type DiagramName = keyof typeof diagrams;
