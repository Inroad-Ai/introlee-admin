import Link from "next/link";

import { ChevronDownIcon } from "@/components/ui/Icons";
import type {
  AgentCallDetail,
  AgentCallSummary,
} from "@/app/(admin)/agent-observability/_lib/types";
import { toMessage, toMessages } from "@/app/(admin)/agent-observability/_lib/content";
import { whyLabel } from "@/app/(admin)/agent-observability/_lib/labels";
import { formatDuration, humanize } from "@/lib/format";

import { AgentStatus } from "./AgentStatus";
import { MessageCard } from "./MessageCard";

/** One AI call inside the step list: what was sent and what came back,
 * opened in place. The full call page is one link away. */
export function CallInline({
  call,
  detail,
}: {
  call: AgentCallSummary;
  detail: AgentCallDetail | undefined;
}) {
  const sent = detail ? toMessages(detail.input) : [];
  const instructions = sent.filter((message) => message.role === "system");
  const lastPerson = [...sent].reverse().find((message) => message.role === "person");
  const reply = detail ? toMessage(detail.output) : null;
  return (
    <details className="group rounded-nest bg-surface-raised/70">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
        <span
          aria-hidden
          className="-rotate-90 text-ink-faint transition-transform group-open:rotate-0"
        >
          <ChevronDownIcon open={false} />
        </span>
        <span className="font-sans-semibold text-ink">
          AI call · {humanize(call.agent ?? call.role ?? "model")}
        </span>
        <span className="text-ink-faint">{call.model ?? ""}</span>
        <span className="ml-auto flex items-center gap-3">
          <span className="tabular-nums text-ink-muted">{formatDuration(call.latency_ms)}</span>
          <AgentStatus status={call.status} />
        </span>
      </summary>
      <div className="space-y-3 border-t border-line px-4 py-4">
        {call.status !== "ok" ? (
          <p className="text-sm text-error">
            {whyLabel(call.status)}
            {call.error_class ? ` · ${humanize(call.error_class)}` : ""}
          </p>
        ) : null}
        {!detail ? (
          <p className="text-sm text-ink-muted">Open the full call to read what was sent.</p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            <section className="space-y-2">
              <h4 className="text-xs font-sans-semibold uppercase tracking-wide text-ink-faint">
                Sent
              </h4>
              {instructions.map((message, index) => (
                <MessageCard key={`i-${index}`} message={message} />
              ))}
              {lastPerson ? (
                <MessageCard message={lastPerson} />
              ) : sent.length === 0 ? (
                <p className="text-sm text-ink-muted">The input was not saved.</p>
              ) : null}
            </section>
            <section className="space-y-2">
              <h4 className="text-xs font-sans-semibold uppercase tracking-wide text-ink-faint">
                Got back
              </h4>
              {reply ? (
                <MessageCard message={reply} title="Model" />
              ) : (
                <p className="text-sm text-ink-muted">No answer was saved.</p>
              )}
            </section>
          </div>
        )}
        <Link
          href={`/agent-observability/calls/${call.id}`}
          className="inline-block text-sm text-signal-teal hover:underline"
        >
          Full call
        </Link>
      </div>
    </details>
  );
}
