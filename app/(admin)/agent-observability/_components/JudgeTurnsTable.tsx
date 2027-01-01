import { CaseOpen, CaseResult } from "@/app/(admin)/agent-observability/_components/EvalCasesTable";
import type {
  AgentEvalCase,
  AgentEvalRunDetail,
} from "@/app/(admin)/agent-observability/_lib/types";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { humanize } from "@/lib/format";

type Turn = { name: string; results: (AgentEvalCase | undefined)[] };

function disagree({ results }: Turn): boolean {
  return new Set(results.flatMap((item) => (item ? [item.passed] : []))).size > 1;
}

/** One row per turn, one column per model. The same turn has the same name in
 * every run, which is what lines them up. */
export function JudgeTurnsTable({ runs }: { runs: AgentEvalRunDetail[] }) {
  const byName = runs.map((run) => new Map(run.cases.map((item) => [item.case, item])));
  const names = [...new Set(runs.flatMap((run) => run.cases.map((item) => item.case)))];
  const turns: Turn[] = names.map((name) => ({
    name,
    results: byName.map((cases) => cases.get(name)),
  }));
  turns.sort((a, b) => Number(disagree(b)) - Number(disagree(a)));
  return (
    <Table
      caption="Each turn with every model's result"
      minWidth="min-w-[60rem]"
      head={
        <>
          <Th>Turn</Th>
          {runs.map(({ run }) => (
            <Th key={run.id}>{run.judge_model || "Model not recorded"}</Th>
          ))}
          <Th>Agent work</Th>
        </>
      }
    >
      {turns.map(({ name, results }) => (
        <Tr key={name}>
          <Td className="max-w-xs">
            <span className="break-words font-sans-semibold text-ink">
              {humanize(name.replace(/ \[[0-9a-f]{8}\]$/, ""))}
            </span>
          </Td>
          {results.map((item, index) => (
            <Td key={runs[index].run.id} className="max-w-xs">
              <CaseResult item={item} />
              {item && !item.passed && item.reason ? (
                <span className="mt-1 block text-xs text-ink-muted">{item.reason}</span>
              ) : null}
            </Td>
          ))}
          <Td>
            <CaseOpen item={results.find(Boolean)} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
