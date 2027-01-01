import "server-only";

import { throwApiError } from "@/lib/api/admin";
import { adminFetch, createAdminClient } from "@/lib/api/client";
import { compactQuery, utcDateBound } from "@/lib/api/query";
import { env } from "@/lib/env";
import type {
  AgentCallDetail,
  AgentCallStatus,
  AgentEvalComparison,
  AgentEvalRunDetail,
  AgentEvalRunPage,
  AgentEvalTrend,
  AgentFailurePage,
  AgentGroupBy,
  AgentJudgeBatch,
  AgentJudgeModels,
  AgentJudgeProvider,
  AgentJudgeSetup,
  AgentJudgeStart,
  AgentPeoplePage,
  AgentPersonGoals,
  AgentRunTree,
  AgentThreadDetail,
  AgentThreadList,
  AgentUsage,
  AgentUserUsage,
} from "@/app/(admin)/agent-observability/_lib/types";

export type {
  AgentCallDetail,
  AgentCallStatus,
  AgentCallSummary,
  AgentFailurePage,
  AgentGroupBy,
  AgentRunTree,
  AgentStepNode,
  AgentUsage,
  AgentUserUsage,
} from "@/app/(admin)/agent-observability/_lib/types";

const RANGE = (from?: string, to?: string) => ({
  from: utcDateBound(from, "start"),
  to: utcDateBound(to, "end"),
});

export async function getAgentRun(token: string, jobId: string): Promise<AgentRunTree> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/runs/{job_id}",
    { params: { path: { job_id: jobId } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getAgentCall(token: string, callId: string): Promise<AgentCallDetail> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/calls/{call_id}",
    { params: { path: { call_id: callId } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

/** Full input and output of a run's first calls, for the inline view. Each read
 * is audited like any call view; a call that cannot be read is skipped. */
export async function getAgentCalls(
  token: string,
  callIds: string[],
  limit = 12,
): Promise<Map<string, AgentCallDetail>> {
  const found = await Promise.all(
    callIds.slice(0, limit).map((id) => getAgentCall(token, id).catch(() => null)),
  );
  return new Map(
    found.filter((call): call is AgentCallDetail => call !== null).map((call) => [call.id, call]),
  );
}

export async function getAgentUsage(
  token: string,
  groupBy: AgentGroupBy,
  range: { from?: string; to?: string } = {},
): Promise<AgentUsage> {
  const { from, to } = compactQuery(range);
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/usage",
    { params: { query: { group_by: groupBy, ...RANGE(from, to) } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getAgentFailures(
  token: string,
  filters: { cursor?: string; status?: string; provider?: string; from?: string; to?: string },
): Promise<AgentFailurePage> {
  const { from, to, status, ...query } = compactQuery(filters);
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/failures",
    {
      params: {
        query: {
          ...query,
          status: status as AgentCallStatus | undefined,
          ...RANGE(from, to),
          limit: 25,
        },
      },
      cache: "no-store",
    },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getAgentUser(
  token: string,
  userId: string,
  cursor?: string,
): Promise<AgentUserUsage> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/users/{user_id}",
    {
      params: { path: { user_id: userId }, query: { cursor: cursor || undefined, limit: 25 } },
      cache: "no-store",
    },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getAgentPeople(token: string, person?: string): Promise<AgentPeoplePage> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/people",
    { params: { query: { person: person?.trim() || undefined, limit: 50 } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getAgentGoals(token: string, userId: string): Promise<AgentPersonGoals> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/users/{user_id}/goals",
    { params: { path: { user_id: userId } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

/** A person's threads under one goal; `null` means the ones tied to no goal. */
export async function getAgentThreads(
  token: string,
  userId: string,
  goalId: string | null,
): Promise<AgentThreadList> {
  const query = goalId ? { user_id: userId, goal_id: goalId } : { user_id: userId, no_goal: true };
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/threads",
    { params: { query }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getAgentThread(
  token: string,
  userId: string,
  threadId: string,
): Promise<AgentThreadDetail> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/threads/{thread_id}",
    {
      params: { path: { thread_id: threadId }, query: { user_id: userId } },
      cache: "no-store",
    },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getEvalRuns(
  token: string,
  filters: { kind?: string; cursor?: string },
): Promise<AgentEvalRunPage> {
  const query = compactQuery(filters);
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/evals/runs",
    { params: { query: { ...query, limit: 25 } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getEvalRun(token: string, runId: string): Promise<AgentEvalRunDetail> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/evals/runs/{run_id}",
    { params: { path: { run_id: runId } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getEvalComparison(
  token: string,
  base: string,
  target: string,
): Promise<AgentEvalComparison> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/evals/compare",
    { params: { query: { base, target } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getEvalTrend(token: string, kind?: string): Promise<AgentEvalTrend> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/evals/trend",
    { params: { query: { kind: kind || undefined, days: 90 } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getJudgeSetup(token: string): Promise<AgentJudgeSetup> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/evals/judge",
    { cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getJudgeBatch(token: string, batchId: string): Promise<AgentJudgeBatch> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/agent-observability/evals/judge/batches/{batch_id}",
    { params: { path: { batch_id: batchId } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

/** A write's answer, or the API's own message when it refused. */
type Answer<T> = { data: T } | { error: string };

function refused(body: unknown, fallback: string): { error: string } {
  const message = (body as { error?: { message?: unknown } } | undefined)?.error?.message;
  return { error: typeof message === "string" && message ? message : fallback };
}

/** The models this key can use, straight from the provider. */
export async function findJudgeModels(
  token: string,
  provider: AgentJudgeProvider["id"],
  apiKey: string | null,
): Promise<Answer<AgentJudgeModels>> {
  const { data, error } = await createAdminClient(token).POST(
    "/admin/agent-observability/evals/judge/models",
    { body: { provider, api_key: apiKey }, cache: "no-store" },
  );
  return data ? { data } : refused(error, "The models could not be loaded. Try again in a moment.");
}

export async function startJudge(
  token: string,
  body: AgentJudgeStart,
): Promise<Answer<{ batch_id: string }>> {
  const { data, error } = await createAdminClient(token).POST(
    "/admin/agent-observability/evals/judge",
    { body, cache: "no-store" },
  );
  return data
    ? { data }
    : refused(error, "The evaluation could not be started. Try again in a moment.");
}

/** The PDF of these runs, or of every judge model's newest run when none is named. */
export async function getEvalReport(token: string, runIds: string[]): Promise<Response> {
  const url = new URL("/admin/agent-observability/evals/report", env.INROAD_ADMIN_API_URL);
  for (const id of runIds) url.searchParams.append("run", id);
  return adminFetch(url, { headers: { authorization: `Bearer ${token}` } });
}
