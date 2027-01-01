import { Badge } from "@/components/ui/Badge";
import { CellLink, Dash, Table, Td, Th, Tr } from "@/components/ui/Table";
import { caseLink } from "@/app/(admin)/agent-observability/_lib/evals";
import type { AgentEvalCase } from "@/app/(admin)/agent-observability/_lib/types";
import { formatDuration, humanize } from "@/lib/format";

import { JudgeChecks } from "./JudgeChecks";

export function CaseResult({ item }: { item: AgentEvalCase | null | undefined }) {
  if (!item) return <Dash />;
  return (
    <span className="flex items-center gap-2">
      <Badge tone={item.passed ? "success" : "rose"} dot>
        {item.passed ? "Passed" : "Failed"}
      </Badge>
      {item.score !== null && item.score !== undefined ? (
        <span className="text-sm tabular-nums text-ink-muted">score {Number(item.score)}</span>
      ) : null}
    </span>
  );
}

export function CaseOpen({ item }: { item: AgentEvalCase | null | undefined }) {
  const link = item ? caseLink(item) : null;
  return link ? <CellLink href={link.href}>{link.label}</CellLink> : <Dash />;
}

/** One row per case, failed first (the API sends them in that order). */
export function EvalCasesTable({ cases }: { cases: AgentEvalCase[] }) {
  return (
    <Table
      caption="Cases in this run, failed first"
      minWidth="min-w-[48rem]"
      head={
        <>
          <Th>Case</Th>
          <Th>Result</Th>
          <Th>Why it failed</Th>
          <Th align="right">Time</Th>
          <Th>Agent work</Th>
        </>
      }
    >
      {cases.map((item) => (
        <Tr key={item.case}>
          <Td>
            <span className="font-sans-semibold text-ink">{humanize(item.case)}</span>
          </Td>
          <Td>
            <CaseResult item={item} />
          </Td>
          <Td muted className="max-w-md">
            {item.passed ? <Dash /> : item.reason || "No reason recorded"}
            <JudgeChecks got={item.got} />
          </Td>
          <Td numeric>{formatDuration(item.latency_ms)}</Td>
          <Td>
            <CaseOpen item={item} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
