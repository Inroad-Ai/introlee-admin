import { EmptyState } from "@/components/ui/EmptyState";
import type {
  AgentCallDetail,
  AgentCallSummary,
  AgentStepNode,
} from "@/app/(admin)/agent-observability/_lib/types";
import { stepLabel, stepService } from "@/app/(admin)/agent-observability/_lib/labels";
import { flattenSteps } from "@/app/(admin)/agent-observability/_lib/tree";
import { formatDuration, humanize } from "@/lib/format";

import { AgentStatus } from "./AgentStatus";
import { CallInline } from "./CallInline";
import { DataCall } from "./DataCall";

function Calls({
  calls,
  details,
}: {
  calls: AgentCallSummary[];
  details: Map<string, AgentCallDetail>;
}) {
  if (calls.length === 0) return null;
  return (
    <ul className="mt-2 space-y-2">
      {calls.map((call) => (
        <li key={call.id}>
          <CallInline call={call} detail={details.get(call.id)} />
        </li>
      ))}
    </ul>
  );
}

/** What happened, in order: each step with its result and time, the failed
 * one with its reason, and every AI call opened in place. */
export function RunTimeline({
  steps,
  calls,
  details,
}: {
  steps: AgentStepNode[];
  calls: AgentCallSummary[];
  details: Map<string, AgentCallDetail>;
}) {
  const flat = flattenSteps(steps);
  const stepIds = new Set(flat.map(({ step }) => step.id));
  const loose = calls.filter((call) => !call.step_id || !stepIds.has(call.step_id));
  if (flat.length === 0 && loose.length === 0) {
    return (
      <div className="border-t border-line px-5 py-6">
        <EmptyState>Nothing was recorded for this run.</EmptyState>
      </div>
    );
  }
  return (
    <ol className="divide-y divide-line border-t border-line">
      {loose.length > 0 ? (
        <li className="px-5 py-3">
          <Calls calls={loose} details={details} />
        </li>
      ) : null}
      {flat.map(({ step, depth }) => {
        const failed = step.status === "failed";
        const service = stepService(step);
        return (
          <li
            key={step.id}
            className={`px-5 py-3 ${failed ? "bg-error-subtle" : ""}`}
            style={{ paddingLeft: `${1.25 + depth * 1.25}rem` }}
          >
            {step.kind === "data_call" ? (
              <DataCall step={step} />
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="min-w-0 flex-1 truncate text-sm font-sans-semibold text-ink">
                    {stepLabel(step)}
                    {service ? (
                      <span className="ml-2 font-sans text-xs text-ink-faint">{service}</span>
                    ) : null}
                  </span>
                  <span className="text-sm tabular-nums text-ink-muted">
                    {formatDuration(step.latency_ms)}
                  </span>
                  <AgentStatus status={step.status} />
                </div>
                {step.error ? (
                  <p className="mt-1 text-sm text-error">{humanize(step.error)}</p>
                ) : null}
              </>
            )}
            <Calls calls={step.calls} details={details} />
          </li>
        );
      })}
    </ol>
  );
}
