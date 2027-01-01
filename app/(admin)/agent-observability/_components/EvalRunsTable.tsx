import { Dash, RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import { PassRate } from "@/app/(admin)/agent-observability/_components/PassRate";
import { evalKindLabel, evalRunHref } from "@/app/(admin)/agent-observability/_lib/evals";
import type { AgentEvalRun } from "@/app/(admin)/agent-observability/_lib/types";
import { formatDuration, formatNumber } from "@/lib/format";

import { FailedCount } from "./Counts";

export function EvalRunsTable({ runs }: { runs: AgentEvalRun[] }) {
  return (
    <Table
      caption="Eval runs, newest first"
      minWidth="min-w-[66rem]"
      head={
        <>
          <Th>Eval</Th>
          <Th>Agent model</Th>
          <Th>Judged by</Th>
          <Th>Passed</Th>
          <Th align="right">Failed</Th>
          <Th align="right">Average time</Th>
          <Th align="right">Slowest</Th>
          <Th>When</Th>
        </>
      }
    >
      {runs.map((run) => (
        <Tr key={run.id} interactive>
          <Td>
            <RowLink href={evalRunHref(run.id)}>{run.label || evalKindLabel(run.kind)}</RowLink>
            <span className="mt-0.5 block text-xs text-ink-faint">{evalKindLabel(run.kind)}</span>
          </Td>
          <Td muted>{run.model || "Not recorded"}</Td>
          <Td muted>{run.judge_model || <Dash />}</Td>
          <Td>
            <PassRate rate={run.pass_rate} passed={run.passed} cases={run.cases} />
          </Td>
          <Td numeric>
            <FailedCount value={run.failed} />
            {run.not_scored > 0 ? (
              <span className="mt-0.5 block font-sans text-xs text-ink-faint">
                {formatNumber(run.not_scored)} not scored
              </span>
            ) : null}
          </Td>
          <Td numeric>{formatDuration(run.avg_latency_ms)}</Td>
          <Td numeric>{formatDuration(run.slowest_latency_ms)}</Td>
          <Td muted>
            <Timestamp value={run.started_at} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
