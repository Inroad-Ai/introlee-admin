import { Pairs, When } from "@/app/(admin)/(panel)/_components/Values";
import type { Schemas } from "@/app/(admin)/(panel)/_lib/api";
import { millis, words } from "@/app/(admin)/(panel)/_lib/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Dash, Table, Td, Th, Tr } from "@/components/ui/Table";

type Run = Pick<
  Schemas["JobRunRow"],
  | "id"
  | "service"
  | "function"
  | "status"
  | "job_try"
  | "started_at"
  | "duration_ms"
  | "summary"
  | "error"
>;

export function JobRuns({ rows }: { rows: Run[] }) {
  return (
    <Table
      caption="Recent job runs"
      minWidth="min-w-[60rem]"
      head={
        <>
          <Th>Job</Th>
          <Th>Status</Th>
          <Th align="right">Try</Th>
          <Th>Started</Th>
          <Th align="right">Took</Th>
          <Th>Counts</Th>
          <Th>Error</Th>
        </>
      }
    >
      {rows.map((run) => (
        <Tr key={`${run.service}-${run.id}`}>
          <Td>
            <span className="block font-sans-medium">{words(run.function)}</span>
            <span className="mt-0.5 block text-xs text-ink-faint">
              {words(run.service.replace("inroad-", ""))}
            </span>
          </Td>
          <Td>
            <StatusBadge
              status={run.status === "interrupted" ? "failed" : run.status}
              label={run.status === "interrupted" ? "Interrupted" : undefined}
            />
          </Td>
          <Td numeric>{run.job_try}</Td>
          <Td>
            <When at={run.started_at} />
          </Td>
          <Td numeric>{millis(run.duration_ms)}</Td>
          <Td>
            <Pairs value={run.summary} />
          </Td>
          <Td muted className="max-w-sm break-words">
            {run.error ?? <Dash />}
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
