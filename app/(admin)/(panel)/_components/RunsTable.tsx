import { When } from "@/app/(admin)/(panel)/_components/Values";
import type { Schemas } from "@/app/(admin)/(panel)/_lib/api";
import { millis, short, words } from "@/app/(admin)/(panel)/_lib/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";

export function RunsTable({
  runs,
  caption = "Runs",
}: {
  runs: Schemas["RunListItem"][];
  caption?: string;
}) {
  return (
    <Table
      caption={caption}
      head={
        <>
          <Th>Run</Th>
          <Th>Status</Th>
          <Th>Outcome</Th>
          <Th>Error</Th>
          <Th>Created</Th>
          <Th align="right">Took</Th>
        </>
      }
    >
      {runs.map((run) => (
        <Tr key={run.id} interactive>
          <Td>
            <CellStack
              title={<RowLink href={`/runs/${run.id}`}>{words(run.kind)}</RowLink>}
              detail={`${short(run.id)} · ${run.subject}`}
            />
          </Td>
          <Td>
            <StatusBadge status={run.status} />
          </Td>
          <Td muted>{words(run.outcome)}</Td>
          <Td muted>{run.error_code ?? "-"}</Td>
          <Td>
            <When at={run.created_at} />
          </Td>
          <Td numeric>{millis(run.duration_ms)}</Td>
        </Tr>
      ))}
    </Table>
  );
}
