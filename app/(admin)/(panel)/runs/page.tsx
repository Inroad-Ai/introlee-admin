import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { RunsNav } from "@/app/(admin)/(panel)/_components/RunsNav";
import { RunsTable } from "@/app/(admin)/(panel)/_components/RunsTable";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { words } from "@/app/(admin)/(panel)/_lib/format";
import { DAY_OPTIONS } from "@/app/(admin)/(panel)/_lib/reasons";
import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";

const PATH = "/runs";
const STATUSES = ["pending", "running", "completed", "failed"];

export default async function RunsPage({
  searchParams,
}: {
  searchParams: Promise<{
    user_id?: string;
    goal_id?: string;
    kind?: string;
    status?: string;
    error_code?: string;
    days?: string;
    cursor?: string;
  }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  try {
    const data = await panelGet(token, "/admin/panel/runs", {
      query: {
        user_id: search.user_id,
        goal_id: search.goal_id,
        kind: search.kind,
        status: search.status,
        error_code: search.error_code,
        days: search.days,
        cursor: search.cursor,
      },
    });
    const filtered = Boolean(
      search.user_id ||
      search.goal_id ||
      search.kind ||
      search.status ||
      search.error_code ||
      search.days,
    );
    return (
      <>
        <PageHeader
          title="Runs and failures"
          description="Every piece of work done for people. Open a run to see its steps."
        />
        <div className="space-y-6">
          <RunsNav active={PATH} />
          <Panel flush title="Runs">
            <FilterBar
              pathname={PATH}
              search={search}
              labels={{
                kind: "Kind",
                status: "Status",
                error_code: "Error",
                user_id: "User",
                goal_id: "Goal",
                days: "Days",
              }}
            >
              {search.goal_id ? (
                <input type="hidden" name="goal_id" value={search.goal_id} />
              ) : null}
              <Field label="Kind" className="min-w-40 flex-1">
                <Input dense name="kind" autoComplete="off" defaultValue={search.kind} />
              </Field>
              <Field label="Status" className="w-40">
                <Select dense name="status" defaultValue={search.status ?? ""}>
                  <option value="">Any</option>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {words(status)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Error code" className="min-w-40 flex-1">
                <Input
                  dense
                  name="error_code"
                  autoComplete="off"
                  defaultValue={search.error_code}
                />
              </Field>
              <Field label="User id" className="min-w-56 flex-1">
                <Input dense name="user_id" autoComplete="off" defaultValue={search.user_id} />
              </Field>
              <Field label="Time range" className="w-36">
                <Select dense name="days" defaultValue={search.days ?? ""}>
                  <option value="">All time</option>
                  {DAY_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {value} days
                    </option>
                  ))}
                </Select>
              </Field>
            </FilterBar>
            {data.items.length === 0 ? (
              <EmptyReadState
                resource="runs"
                title={filtered ? "No runs match these filters" : "No runs yet"}
                resetHref={filtered ? PATH : undefined}
              />
            ) : (
              <RunsTable runs={data.items} />
            )}
            <CursorPager
              pathname={PATH}
              search={search}
              nextCursor={data.next_cursor}
              count={data.items.length}
            />
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
