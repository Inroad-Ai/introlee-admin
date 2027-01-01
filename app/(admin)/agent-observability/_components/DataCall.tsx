import { ChevronDownIcon } from "@/components/ui/Icons";
import { isRecord } from "@/app/(admin)/agent-observability/_lib/content";
import { stepLabel, stepService } from "@/app/(admin)/agent-observability/_lib/labels";
import { formatDuration, humanize } from "@/lib/format";

import { AgentStatus } from "./AgentStatus";
import { ValueCards } from "./ValueCards";

type DataCallStep = {
  kind: string;
  name: string;
  status: string;
  error?: string | null;
  latency_ms?: number | null;
  input?: unknown;
  output?: unknown;
  label?: string | null;
  summary?: string | null;
};

function Saved({ title, value }: { title: string; value: unknown }) {
  const cut = isRecord(value) && value.truncated === true;
  return (
    <section className="min-w-0 space-y-2">
      <h4 className="text-xs font-sans-semibold uppercase tracking-wide text-ink-faint">{title}</h4>
      {cut ? (
        <>
          <p className="text-xs text-ink-faint">Too long to keep in full; the start is shown.</p>
          <p className="whitespace-pre-wrap break-all font-mono text-xs text-ink-muted">
            {String(value.preview ?? "")}
          </p>
        </>
      ) : (
        <ValueCards value={value} />
      )}
    </section>
  );
}

/** A call to another service as one line ("Read companies · 12 results"),
 * opening to what was sent and what came back. Calls saved before bodies
 * were kept stay a plain line. */
export function DataCall({ step }: { step: DataCallStep }) {
  const service = stepService(step);
  const got = isRecord(step.output) ? step.output.body : undefined;
  const hasData = step.input != null || got != null;
  const line = (
    <>
      <span className="min-w-0 flex-1 truncate text-ink">
        {stepLabel(step)}
        {step.summary ? <span className="ml-2 text-ink-muted">· {step.summary}</span> : null}
        {service ? <span className="ml-2 text-xs text-ink-faint">{service}</span> : null}
        {step.error ? <span className="ml-2 text-error">{humanize(step.error)}</span> : null}
      </span>
      <span className="tabular-nums text-ink-muted">{formatDuration(step.latency_ms)}</span>
      <AgentStatus status={step.status} />
    </>
  );
  if (!hasData) return <div className="flex flex-wrap items-center gap-3 text-sm">{line}</div>;
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 text-sm">
        <span
          aria-hidden
          className="-rotate-90 text-ink-faint transition-transform group-open:rotate-0"
        >
          <ChevronDownIcon open={false} />
        </span>
        {line}
      </summary>
      <div className="mt-3 grid gap-3 rounded-nest bg-surface-raised p-4 lg:grid-cols-2">
        <Saved title="Sent" value={step.input ?? null} />
        <Saved title="Got back" value={got ?? null} />
      </div>
    </details>
  );
}
