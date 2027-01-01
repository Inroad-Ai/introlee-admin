import type { components, operations } from "@/lib/api/schema";

type Schemas = components["schemas"];
export type AgentRunTree = Schemas["AgentRunTree"];
export type AgentStepNode = Schemas["AgentStepNode"];
export type AgentCallSummary = Schemas["AgentCallSummary"];
export type AgentCallDetail = Schemas["AgentCallDetail"];
export type AgentFailurePage = Schemas["AgentFailurePage"];
export type AgentUsage = Schemas["AgentUsage"];
export type AgentUserUsage = Schemas["AgentUserUsage"];
export type AgentPeoplePage = Schemas["AgentPeoplePage"];
export type AgentPerson = Schemas["AgentPerson"];
export type AgentPersonGoals = Schemas["AgentPersonGoals"];
export type AgentGoalSummary = Schemas["AgentGoalSummary"];
export type AgentThreadList = Schemas["AgentThreadList"];
export type AgentThreadSummary = Schemas["AgentThreadSummary"];
export type AgentThreadDetail = Schemas["AgentThreadDetail"];
export type AgentTurn = Schemas["AgentTurn"];
export type AgentTurnRun = Schemas["AgentTurnRun"];
export type AgentEvalRun = Schemas["AgentEvalRun"];
export type AgentEvalRunPage = Schemas["AgentEvalRunPage"];
export type AgentEvalCase = Schemas["AgentEvalCase"];
export type AgentEvalRunDetail = Schemas["AgentEvalRunDetail"];
export type AgentEvalCaseChange = Schemas["AgentEvalCaseChange"];
export type AgentEvalComparison = Schemas["AgentEvalComparison"];
export type AgentEvalTrend = Schemas["AgentEvalTrend"];
export type AgentJudgeSetup = Schemas["AgentJudgeSetup"];
export type AgentJudgeProvider = Schemas["AgentJudgeProvider"];
export type AgentJudgeModels = Schemas["AgentJudgeModels"];
export type AgentJudgeStart = Schemas["AgentJudgeStart"];
export type AgentJudgeBatch = Schemas["AgentJudgeBatch"];
export type AgentJudgeProgress = Schemas["AgentJudgeProgress"];

type FailuresQuery = NonNullable<
  operations["list_failures_admin_agent_observability_failures_get"]["parameters"]["query"]
>;
export type AgentGroupBy = NonNullable<
  NonNullable<
    operations["get_usage_admin_agent_observability_usage_get"]["parameters"]["query"]
  >["group_by"]
>;
export type AgentCallStatus = NonNullable<FailuresQuery["status"]>;
