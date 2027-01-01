import { TimeChart, type TimePoint } from "@/components/ui/charts/TimeChart";
import { passPercent } from "@/app/(admin)/agent-observability/_lib/evals";
import type { AgentEvalTrend } from "@/app/(admin)/agent-observability/_lib/types";
import { formatDateTime } from "@/lib/format";

/** Pass rate of each finished run, oldest first, one point per run. */
export function EvalTrendChart({ trend }: { trend: AgentEvalTrend }) {
  const points: TimePoint[] = trend.points.map((point) => ({
    bucket: point.id,
    label: formatDateTime(point.started_at),
    passed: passPercent(point.pass_rate) ?? 0,
  }));
  return (
    <TimeChart
      kind="area"
      points={points}
      series={[{ key: "passed", label: "Passed (%)", color: "teal" }]}
      emptyMessage="No finished eval runs in the last 90 days."
    />
  );
}
