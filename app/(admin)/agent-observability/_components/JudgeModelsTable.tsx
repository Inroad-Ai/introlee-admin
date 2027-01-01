import { AgentStatus } from "@/app/(admin)/agent-observability/_components/AgentStatus";
import { PassRate } from "@/app/(admin)/agent-observability/_components/PassRate";
import {
  evalCompareHref,
  evalRunHref,
  problemText,
  providerLabel,
} from "@/app/(admin)/agent-observability/_lib/evals";
import type {
  AgentEvalRunDetail,
  AgentJudgeProgress,
} from "@/app/(admin)/agent-observability/_lib/types";
import { Meter } from "@/components/ui/Meter";
import { CellLink, CellStack, Dash, Table, Td, Th, Tr } from "@/components/ui/Table";
import { formatNumber } from "@/lib/format";

function averageScore(run: AgentEvalRunDetail | undefined): number | null {
  const scores = (run?.cases ?? []).flatMap((item) =>
    item.score === null || item.score === undefined ? [] : [Number(item.score)],
  );
  return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
}

function Progress({ judge, turns }: { judge: AgentJudgeProgress; turns: number | null }) {
  if (turns === null) return <span className="text-ink-faint">Reading the turns</span>;
  const done = judge.scored + judge.not_scored;
  return (
    <span className="flex items-center gap-3">
      <Meter percent={turns > 0 ? (done / turns) * 100 : 0} className="w-24 shrink-0" />
      <span className="whitespace-nowrap text-sm tabular-nums text-ink-muted">
        {formatNumber(judge.scored)} of {formatNumber(turns)}
        {judge.not_scored > 0 ? ` · ${formatNumber(judge.not_scored)} not scored` : null}
      </span>
    </span>
  );
}

/** The chosen models side by side: progress while running, results after. */
export function JudgeModelsTable({
  judges,
  turns,
  runs,
}: {
  judges: AgentJudgeProgress[];
  turns: number | null;
  /** The finished runs that could be read, for what only their cases tell. */
  runs: AgentEvalRunDetail[];
}) {
  const first = judges.find((judge) => judge.run_id);
  return (
    <Table
      caption="Models in this evaluation"
      minWidth="min-w-[60rem]"
      head={
        <>
          <Th>Model</Th>
          <Th>Status</Th>
          <Th>Turns scored</Th>
          <Th>Passed</Th>
          <Th align="right">Average score</Th>
          <Th>Results</Th>
        </>
      }
    >
      {judges.map((judge) => {
        const average = averageScore(runs.find(({ run }) => run.id === judge.run_id));
        return (
          <Tr key={`${judge.provider} ${judge.model}`}>
            <Td>
              <CellStack title={judge.model} detail={providerLabel(judge.provider)} />
            </Td>
            <Td>
              <AgentStatus status={judge.status} />
              {judge.error ? (
                <span className="mt-1 block max-w-xs text-xs text-error">
                  {problemText(judge.error)}
                </span>
              ) : null}
            </Td>
            <Td>
              <Progress judge={judge} turns={turns} />
            </Td>
            <Td>
              {judge.scored > 0 ? (
                <PassRate
                  rate={judge.passed / judge.scored}
                  passed={judge.passed}
                  cases={judge.scored}
                />
              ) : (
                <Dash />
              )}
            </Td>
            <Td numeric>{average === null ? <Dash /> : `${average} of 100`}</Td>
            <Td>
              {judge.run_id ? (
                <span className="flex flex-col gap-1">
                  <CellLink href={evalRunHref(judge.run_id)}>See every turn</CellLink>
                  {first?.run_id && first.run_id !== judge.run_id ? (
                    <CellLink href={evalCompareHref(first.run_id, judge.run_id)}>
                      Compare with {first.model}
                    </CellLink>
                  ) : null}
                </span>
              ) : (
                <Dash />
              )}
            </Td>
          </Tr>
        );
      })}
    </Table>
  );
}
