import { Meter } from "@/components/ui/Meter";
import { passPercent } from "@/app/(admin)/agent-observability/_lib/evals";
import { formatNumber } from "@/lib/format";

/** Pass rate as a bar with the share and counts printed beside it. */
export function PassRate({
  rate,
  passed,
  cases,
}: {
  rate: number | null | undefined;
  passed: number;
  cases: number;
}) {
  const percent = passPercent(rate);
  if (percent === null) return <span className="text-sm text-ink-faint">No cases</span>;
  return (
    <span className="flex items-center gap-3">
      <Meter
        percent={percent}
        tone={percent >= 90 ? "teal" : percent >= 60 ? "amber" : "rose"}
        className="w-24"
      />
      <span className="text-sm tabular-nums text-ink-muted">
        {percent}% · {formatNumber(passed)} of {formatNumber(cases)}
      </span>
    </span>
  );
}
