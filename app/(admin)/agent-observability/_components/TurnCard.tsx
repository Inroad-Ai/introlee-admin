import Link from "next/link";

import { ChevronDownIcon } from "@/components/ui/Icons";
import { Timestamp } from "@/components/ui/Timestamp";
import type { AgentTurn, AgentTurnRun } from "@/app/(admin)/agent-observability/_lib/types";
import { featureLabel, stepLabel, whyLabel } from "@/app/(admin)/agent-observability/_lib/labels";
import { formatDuration, humanize } from "@/lib/format";

import { AgentStatus } from "./AgentStatus";
import { DataCall } from "./DataCall";

const ROW = "flex flex-wrap items-center gap-3 text-sm";

function Bubble({ who, text, tone }: { who: string; text: string; tone: string }) {
  return (
    <div className={`rounded-nest p-4 text-ink ${tone}`}>
      <p className="mb-1 text-xs font-sans-semibold uppercase tracking-wide text-ink-faint">
        {who}
      </p>
      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{text}</p>
    </div>
  );
}

/** One run inside a turn: the agents that worked and the AI calls they made,
 * slow or failed ones easy to spot. */
function RunWork({ run }: { run: AgentTurnRun }) {
  return (
    <li className="space-y-2 rounded-nest bg-surface-raised/70 px-4 py-3">
      <div className={ROW}>
        <Link
          href={`/agent-observability/runs/${run.job_id}`}
          className="min-w-0 flex-1 truncate font-sans-semibold text-ink hover:underline"
        >
          {featureLabel(run.kind)}
        </Link>
        <span className="tabular-nums text-ink-muted">{formatDuration(run.latency_ms)}</span>
        <AgentStatus status={run.status} />
      </div>
      {run.error ? <p className="text-sm text-error">{humanize(run.error)}</p> : null}
      {run.agents.length > 0 ? (
        <ul className="space-y-1 border-l border-line pl-4">
          {run.agents.map((agent, index) => (
            <li key={`${agent.name}-${index}`} className={agent.kind === "data_call" ? "" : ROW}>
              {agent.kind === "data_call" ? (
                <DataCall step={agent} />
              ) : (
                <>
                  <span className="min-w-0 flex-1 truncate text-ink">
                    {stepLabel(agent)}
                    {agent.error ? (
                      <span className="ml-2 text-error">{humanize(agent.error)}</span>
                    ) : null}
                  </span>
                  <span className="tabular-nums text-ink-muted">
                    {formatDuration(agent.latency_ms)}
                  </span>
                  <AgentStatus status={agent.status} />
                </>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {run.calls.length > 0 ? (
        <ul className="space-y-1 border-l border-line pl-4">
          {run.calls.map((call) => (
            <li key={call.id} className={ROW}>
              <Link
                href={`/agent-observability/calls/${call.id}`}
                className="min-w-0 flex-1 truncate text-ink hover:underline"
              >
                AI call · {humanize(call.agent ?? call.role ?? "model")}
                {call.status !== "ok" ? (
                  <span className="ml-2 text-error">{whyLabel(call.status)}</span>
                ) : null}
              </Link>
              <span className="tabular-nums text-ink-muted">{formatDuration(call.latency_ms)}</span>
              <AgentStatus status={call.status} />
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

/** One turn of a thread, read like a chat: what the person asked, what came
 * back, and (opened on demand) which agents did the work. */
export function TurnCard({ turn, index }: { turn: AgentTurn; index: number }) {
  const failed = turn.status === "failed";
  return (
    <article
      className={`space-y-3 rounded-card bg-surface p-5 shadow-card ${failed ? "ring-1 ring-error" : ""}`}
    >
      <header className={ROW}>
        <h3 className="flex-1 font-sans-semibold text-ink">Turn {index + 1}</h3>
        <span className="text-ink-muted">
          <Timestamp value={turn.started_at} />
        </span>
        <span className="tabular-nums text-ink-muted">{formatDuration(turn.latency_ms)}</span>
        <AgentStatus status={turn.status} />
      </header>
      {turn.asked ? <Bubble who="Asked" text={turn.asked} tone="bg-signal-amber-subtle" /> : null}
      {turn.error ? (
        <p className="rounded-nest bg-error-subtle p-4 text-sm font-sans-semibold text-error">
          Failed: {humanize(turn.error)}
        </p>
      ) : null}
      {turn.answer ? (
        <Bubble who="Answer" text={turn.answer} tone="bg-signal-teal-subtle" />
      ) : !turn.error && !turn.asked ? (
        <p className="text-sm text-ink-muted">Nothing was said in this turn.</p>
      ) : null}
      {turn.runs.length > 0 ? (
        <details className="group" open={failed}>
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm text-ink-muted hover:text-ink">
            <span
              aria-hidden
              className="-rotate-90 text-ink-faint transition-transform group-open:rotate-0"
            >
              <ChevronDownIcon open={false} />
            </span>
            What the agents did
          </summary>
          <ul className="mt-3 space-y-2">
            {turn.runs.map((run) => (
              <RunWork key={run.job_id} run={run} />
            ))}
          </ul>
        </details>
      ) : null}
    </article>
  );
}
