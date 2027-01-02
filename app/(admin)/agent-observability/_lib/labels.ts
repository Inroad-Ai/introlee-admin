import type { AgentStepNode } from "@/app/(admin)/agent-observability/_lib/types";
import { humanize } from "@/lib/format";

const FEATURES: Record<string, string> = {
  chat_turn: "Ask Introlee reply",
  chat_summary: "Chat summary",
  goal_run: "Goal plan",
  daily_review: "Daily review",
  intake: "Onboarding",
  journey_recommendation: "Journey suggestion",
  tailor: "Resume tailoring",
  outreach: "Outreach draft",
  founder_brief: "Founder brief",
  industry: "Industry map",
  project: "Project",
  approval_decided: "Approval",
};

/** A job kind as the feature a person would recognise. */
export function featureLabel(kind: string | null | undefined): string {
  if (!kind) return "Not set";
  return FEATURES[kind] ?? humanize(kind);
}

const WHY: Record<string, string> = {
  rate_limited: "Hit rate limit",
  key_rejected: "Key refused",
  invalid_output: "Bad answer format",
  budget_exceeded: "Over call budget",
  not_configured: "Model not set up",
  error: "Error",
};

/** Why a model call failed, in plain words. */
export function whyLabel(status: string): string {
  return WHY[status] ?? humanize(status);
}

const ID = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d+)$/i;
const NOISE = new Set(["internal", "v1", "v2", "api", "users", "admin"]);
const WORDS: Record<string, string> = { llm: "model settings", context: "profile" };

/** A data call step ("inroad-api GET /internal/v1/users/<id>/llm/agent_reader")
 * as a short action ("Read model settings · agent reader"); never a raw URL. */
function dataCallLabel(name: string): string {
  const [, method = "GET", path = ""] = name.split(" ");
  const parts = path
    .split("?")[0]
    .split("/")
    .filter((part) => part && !ID.test(part) && !NOISE.has(part.toLowerCase()))
    .map((part) => WORDS[part.toLowerCase()] ?? humanize(part).toLowerCase());
  const verb = method.toUpperCase() === "GET" ? "Read" : "Save";
  if (parts.length === 0) return `${verb} data`;
  return `${verb} ${parts.slice(-2).join(" · ")}`;
}

/** The name a step shows in the run's step list. */
export function stepLabel(
  step: Pick<AgentStepNode, "kind" | "name"> & { label?: string | null },
): string {
  if (step.kind === "data_call") return step.label || dataCallLabel(step.name);
  if (step.kind === "tool") return `Tool: ${humanize(step.name)}`;
  return humanize(step.name);
}

/** The other service a data call went to, for a muted hint. */
export function stepService(step: Pick<AgentStepNode, "kind" | "name">): string | null {
  if (step.kind !== "data_call") return null;
  return humanize(step.name.split(" ")[0] ?? "");
}
