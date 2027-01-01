import { AuditTable } from "@/app/(admin)/(panel)/_components/AuditTable";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";

const PATH = "/audit";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{
    action?: string;
    target_user_id?: string;
    request_id?: string;
    cursor?: string;
  }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  try {
    const data = await panelGet(token, "/admin/panel/audit", {
      query: {
        action: search.action,
        target_user_id: search.target_user_id,
        request_id: search.request_id,
        cursor: search.cursor,
      },
    });
    const filtered = Boolean(search.action || search.target_user_id || search.request_id);
    return (
      <>
        <PageHeader
          title="Audit"
          description={data.scope === "own" ? "Only your own actions." : "Actions by all admins."}
        />
        <Panel flush title="Audit trail">
          <FilterBar
            pathname={PATH}
            search={search}
            labels={{ action: "Action", target_user_id: "User", request_id: "Request" }}
          >
            <Field label="Action" className="min-w-40 flex-1">
              <Input dense name="action" autoComplete="off" defaultValue={search.action} />
            </Field>
            <Field label="Target user id" className="min-w-56 flex-1">
              <Input
                dense
                name="target_user_id"
                autoComplete="off"
                defaultValue={search.target_user_id}
              />
            </Field>
            <Field label="Request id" className="min-w-56 flex-1">
              <Input dense name="request_id" autoComplete="off" defaultValue={search.request_id} />
            </Field>
          </FilterBar>
          {data.items.length === 0 ? (
            <EmptyReadState
              resource="audit entries"
              title={filtered ? "No entries match these filters" : "No entries yet"}
              resetHref={filtered ? PATH : undefined}
            />
          ) : (
            <AuditTable rows={data.items} />
          )}
          <CursorPager
            pathname={PATH}
            search={search}
            nextCursor={data.next_cursor}
            count={data.items.length}
          />
        </Panel>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
