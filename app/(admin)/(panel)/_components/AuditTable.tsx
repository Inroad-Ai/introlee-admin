import { When } from "@/app/(admin)/(panel)/_components/Values";
import type { Schemas } from "@/app/(admin)/(panel)/_lib/api";
import { short, words } from "@/app/(admin)/(panel)/_lib/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellLink, Table, Td, Th, Tr } from "@/components/ui/Table";

export function AuditTable({ rows }: { rows: Schemas["AuditRow"][] }) {
  return (
    <Table
      caption="Audit trail"
      minWidth="min-w-[64rem]"
      head={
        <>
          <Th>Time</Th>
          <Th>Admin</Th>
          <Th>Action</Th>
          <Th>Outcome</Th>
          <Th>Target</Th>
          <Th>Reason</Th>
          <Th>Case</Th>
          <Th>Request id</Th>
        </>
      }
    >
      {rows.map((row) => (
        <Tr key={row.id}>
          <Td>
            <When at={row.created_at} />
          </Td>
          <Td muted>{row.admin_email ?? short(row.admin_user_id)}</Td>
          <Td>{words(row.action)}</Td>
          <Td>
            <StatusBadge status={row.outcome} />
          </Td>
          <Td muted>
            {row.target_user_id ? (
              <CellLink href={`/users/${row.target_user_id}`}>
                User {short(row.target_user_id)}
              </CellLink>
            ) : row.target_type ? (
              `${words(row.target_type)} ${short(row.target_id)}`
            ) : (
              "-"
            )}
          </Td>
          <Td muted>{words(row.reason)}</Td>
          <Td muted>{row.case_reference ?? "-"}</Td>
          <Td muted>
            <span title={row.request_id ?? undefined}>{short(row.request_id)}</span>
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
