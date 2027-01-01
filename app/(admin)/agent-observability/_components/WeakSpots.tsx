import { EmptyState } from "@/components/ui/EmptyState";
import { Meter } from "@/components/ui/Meter";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import type { AgentUsage } from "@/app/(admin)/agent-observability/_lib/types";
import { failRate } from "@/app/(admin)/agent-observability/_lib/format";
import { formatDuration, formatNumber } from "@/lib/format";

type Row = AgentUsage["rows"][number];

/** Worst first: highest failure rate, then the slowest. */
function worstFirst(a: Row, b: Row): number {
  const rate = failRate(b.failed_calls, b.calls) - failRate(a.failed_calls, a.calls);
  if (rate !== 0) return rate;
  return (b.slowest_latency_ms ?? 0) - (a.slowest_latency_ms ?? 0);
}

export function WeakSpots({
  usage,
  title,
  label,
}: {
  usage: AgentUsage;
  title: string;
  label: (key: string | null) => string;
}) {
  if (usage.rows.length === 0) {
    return (
      <div className="border-t border-line px-5 py-6">
        <EmptyState>No AI calls in this range.</EmptyState>
      </div>
    );
  }
  return (
    <Table
      caption={title}
      minWidth="min-w-[40rem]"
      head={
        <>
          <Th>{title}</Th>
          <Th align="right">AI calls</Th>
          <Th>Failed</Th>
          <Th align="right">Average time</Th>
          <Th align="right">Slowest</Th>
        </>
      }
    >
      {[...usage.rows].sort(worstFirst).map((row) => {
        const rate = failRate(row.failed_calls, row.calls);
        return (
          <Tr key={row.key ?? "none"}>
            <Td>
              <span className="font-sans-semibold text-ink">{label(row.key)}</span>
            </Td>
            <Td numeric>{formatNumber(row.calls)}</Td>
            <Td>
              <span className="flex items-center gap-3">
                <Meter
                  percent={rate}
                  tone={rate >= 20 ? "rose" : rate > 0 ? "amber" : "teal"}
                  className="w-24"
                />
                <span className="text-sm tabular-nums text-ink-muted">
                  {rate}% · {formatNumber(row.failed_calls)}
                </span>
              </span>
            </Td>
            <Td numeric>{formatDuration(row.avg_latency_ms)}</Td>
            <Td numeric>{formatDuration(row.slowest_latency_ms)}</Td>
          </Tr>
        );
      })}
    </Table>
  );
}
