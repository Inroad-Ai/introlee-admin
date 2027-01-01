import { StatStrip } from "@/components/ui/Stat";
import type { AgentUsage } from "@/app/(admin)/agent-observability/_lib/types";
import { failRate } from "@/app/(admin)/agent-observability/_lib/format";
import { formatDuration, formatNumber } from "@/lib/format";

/** How healthy the agents' AI calls were: volume, failures, speed. */
export function HealthStats({ usage, label }: { usage: AgentUsage; label: string }) {
  const calls = usage.rows.reduce((sum, row) => sum + row.calls, 0);
  const failed = usage.rows.reduce((sum, row) => sum + row.failed_calls, 0);
  const timed = usage.rows.filter((row) => row.avg_latency_ms !== null && row.calls > 0);
  const timedCalls = timed.reduce((sum, row) => sum + row.calls, 0);
  const average =
    timedCalls > 0
      ? timed.reduce((sum, row) => sum + (row.avg_latency_ms ?? 0) * row.calls, 0) / timedCalls
      : null;
  const slowest = usage.rows.reduce<number | null>(
    (max, row) =>
      row.slowest_latency_ms === null || row.slowest_latency_ms === undefined
        ? max
        : Math.max(max ?? 0, row.slowest_latency_ms),
    null,
  );
  return (
    <StatStrip
      label={label}
      items={[
        { label: "AI calls", value: formatNumber(calls) },
        {
          label: "Failed",
          value: `${failRate(failed, calls)}%`,
          hint: `${formatNumber(failed)} of ${formatNumber(calls)}`,
        },
        {
          label: "Average time",
          value: formatDuration(average === null ? null : Math.round(average)),
        },
        { label: "Slowest", value: formatDuration(slowest) },
      ]}
    />
  );
}
