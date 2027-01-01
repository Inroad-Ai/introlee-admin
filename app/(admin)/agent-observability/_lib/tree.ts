import type { AgentStepNode } from "@/app/(admin)/agent-observability/_lib/types";

export type FlatStep = { step: AgentStepNode; depth: number };

/** Steps in the order they ran, children right after their parent. */
export function flattenSteps(steps: AgentStepNode[], depth = 0): FlatStep[] {
  return steps.flatMap((step) => [
    { step, depth },
    ...flattenSteps(step.children ?? [], depth + 1),
  ]);
}
