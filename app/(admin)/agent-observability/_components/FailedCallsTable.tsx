import { CellLink, Dash, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import type { AgentFailurePage } from "@/app/(admin)/agent-observability/_lib/types";
import { whyLabel } from "@/app/(admin)/agent-observability/_lib/labels";
import { humanize } from "@/lib/format";

import { Person } from "./Person";

export function FailedCallsTable({ calls }: { calls: AgentFailurePage["items"] }) {
  return (
    <Table
      caption="Failed AI calls"
      minWidth="min-w-[44rem]"
      head={
        <>
          <Th>Agent</Th>
          <Th>Person</Th>
          <Th>Why</Th>
          <Th>When</Th>
          <Th align="right">
            <span className="sr-only">Run</span>
          </Th>
        </>
      }
    >
      {calls.map((call) => (
        <Tr key={call.id}>
          <Td>
            <CellLink href={`/agent-observability/calls/${call.id}`}>
              {humanize(call.agent ?? call.role ?? "AI call")}
            </CellLink>
          </Td>
          <Td>
            <Person userId={call.user_id} email={call.user_email} />
          </Td>
          <Td>
            <span className="text-sm text-error">{whyLabel(call.status)}</span>
          </Td>
          <Td muted>
            <Timestamp value={call.created_at} />
          </Td>
          <Td align="right">
            {call.job_id ? (
              <CellLink href={`/agent-observability/runs/${call.job_id}`}>Open run</CellLink>
            ) : (
              <Dash />
            )}
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
