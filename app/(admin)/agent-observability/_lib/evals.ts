import type { AgentEvalCase, AgentEvalRun } from "@/app/(admin)/agent-observability/_lib/types";
import { threadHref } from "@/app/(admin)/agent-observability/_lib/links";
import { formatDateTime, humanize } from "@/lib/format";

export const EVALS = "/agent-observability/evals";
export const ASK_JUDGE = "ask_judge";
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const KINDS: Record<string, string> = {
  intake_bench: "Intake benchmark",
  planner: "Planner",
  live_scenarios: "Live scenarios",
  live_journeys: "Live journeys",
  ask_judge: "Ask Introlee judge",
};

export function evalKindLabel(kind: string): string {
  return KINDS[kind] ?? humanize(kind);
}

export function evalRunHref(runId: string): string {
  return `${EVALS}/runs/${runId}`;
}

export function evalCompareHref(base: string, target: string): string {
  return `${EVALS}/compare?${new URLSearchParams({ base, target }).toString()}`;
}

export function evalBatchHref(batchId: string): string {
  return `${EVALS}/judge/${batchId}`;
}

/** A PDF of these runs; with none, of every judge model's newest run. */
export function evalReportHref(runIds: string[] = []): string {
  const query = new URLSearchParams(runIds.map((id) => ["run", id])).toString();
  return `${EVALS}/report${query ? `?${query}` : ""}`;
}

/** Tells runs apart by when they ran and, for a judged run, by who judged it:
 * two judges score the same agent model. */
export function evalRunName(run: AgentEvalRun): string {
  const who = run.judge_model ? `judged by ${run.judge_model}` : run.model || "model not recorded";
  return `${formatDateTime(run.started_at)} · ${who}`;
}

export const MAX_JUDGES = 4;
export const TURN_LIMITS = [5, 10, 20, 50] as const;
export const DAY_RANGES = [7, 30, 90] as const;

const PROVIDERS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic (Claude)",
  gemini: "Google Gemini",
  qwen: "Qwen",
};

export function providerLabel(provider: string): string {
  return PROVIDERS[provider] ?? humanize(provider);
}

const PROBLEMS: Record<string, string> = {
  key_rejected: "The provider refused the API key.",
  key_not_allowed:
    "The provider knows this API key but refuses to run models with it. Use another key, or leave the key empty to use the saved one.",
  key_leaked:
    "The provider turned this API key off because it was found in public. Create a new key.",
  project_denied:
    "The provider has blocked the project this API key belongs to. Use a key from another project, or contact the provider.",
  api_disabled:
    "The model API is not turned on for this key's project. Turn it on with the provider, then try again.",
  key_restricted:
    "This API key is restricted and may not call this model API. Change its restrictions, or use another key.",
  no_credit: "The provider account has no credit left.",
  model_not_found: "The provider does not know this model, or this key cannot use it.",
  request_refused: "The provider refused the request for this model.",
  rate_limited: "The provider's limit was reached and did not clear in time.",
  bad_answer: "The model did not answer in the asked form.",
  provider_unavailable: "The provider did not answer.",
  not_saved: "The scores could not be saved.",
  no_turns: "No chat turns in this period could be scored. Try a longer period.",
  record_unavailable: "The agent record could not be read. Try again in a moment.",
  stopped: "The evaluation was stopped before it finished.",
};

/** What went wrong in an evaluation, in plain words. */
export function problemText(code: string): string {
  return PROBLEMS[code] ?? "Something went wrong with this model.";
}

/** Pass rate as a whole percent, or null when the run had no cases. */
export function passPercent(rate: number | null | undefined): number | null {
  return rate === null || rate === undefined ? null : Math.round(rate * 100);
}

/** Where a case's own agent work can be read: its thread when it belongs to a
 * person, else the run it was recorded as. */
export function caseLink(item: AgentEvalCase): { href: string; label: string } | null {
  if (item.user_id && item.thread_id) {
    return { href: threadHref(item.user_id, item.thread_id), label: "Open thread" };
  }
  if (item.job_id) return { href: `/agent-observability/runs/${item.job_id}`, label: "Open run" };
  return null;
}

export const CHANGES = ["worse", "better", "same", "new", "missing"] as const;
export type Change = (typeof CHANGES)[number];

export const CHANGE_LABEL: Record<Change, string> = {
  worse: "Worse",
  better: "Better",
  same: "Same",
  new: "New",
  missing: "Missing",
};

export const CHANGE_HELP: Record<Change, string> = {
  worse: "Passed before and fails now, or the score fell by 5 or more.",
  better: "Failed before and passes now, or the score rose by 5 or more.",
  same: "Same result in both runs.",
  new: "Only in the second run.",
  missing: "Only in the first run.",
};
