import { ActionForm } from "@/app/(admin)/(panel)/_components/ActionForm";
import { DaysTabs } from "@/app/(admin)/(panel)/_components/DaysTabs";
import { Flash } from "@/app/(admin)/(panel)/_components/Flash";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { When } from "@/app/(admin)/(panel)/_components/Values";
import { currentAdmin, panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, short, words } from "@/app/(admin)/(panel)/_lib/format";
import { days } from "@/app/(admin)/(panel)/_lib/reasons";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { CellLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { can } from "@/lib/permissions";

const PATH = "/outreach";

export default async function OutreachPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string; done?: string; error?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  const range = days(search.days);
  const back = `${PATH}?days=${range}`;
  try {
    const [data, admin] = await Promise.all([
      panelGet(token, "/admin/panel/outreach", { query: { days: range } }),
      currentAdmin(token),
    ]);
    const canPause = can(admin.permissions, "outreach.pause");
    const active = data.pauses.filter((pause) => pause.active);
    return (
      <>
        <PageHeader
          title="Messages and sending"
          description="Messages drafted, sent and answered, and pauses on sending."
          actions={<DaysTabs pathname={PATH} search={{ days: search.days }} value={range} />}
        />
        <div className="space-y-6">
          <Flash search={search} />
          <StatStrip
            label="Totals"
            columns={4}
            items={[
              { label: "Drafts", value: count(data.drafts) },
              { label: "Scheduled", value: count(data.scheduled) },
              { label: "Sent", value: count(data.sent) },
              { label: "Failed", value: count(data.failed) },
              { label: "Delivery unknown", value: count(data.delivery_unknown) },
              { label: "Replies", value: count(data.replies) },
              { label: "Bounced", value: count(data.bounced) },
              { label: "Active pauses", value: count(active.length) },
            ]}
          />
          <Notice tone="error" boxed>
            Do not resend messages with unknown delivery in bulk. Some of them may already have
            arrived.
          </Notice>
          <Panel title="Log actions">
            {data.log_actions.length === 0 ? (
              <EmptyState>No log entries in this time range.</EmptyState>
            ) : (
              <ul className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {data.log_actions.map((item) => (
                  <li key={item.key} className="flex justify-between gap-4">
                    <span>{item.label}</span>
                    <span className="tabular-nums text-ink-muted">{count(item.value)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel flush title="Pauses">
            {data.pauses.length === 0 ? (
              <EmptyReadState resource="pauses" description="Sending has not been paused." />
            ) : (
              <Table
                caption="Pauses"
                minWidth="min-w-[60rem]"
                head={
                  <>
                    <Th>Scope</Th>
                    <Th>State</Th>
                    <Th>Reason</Th>
                    <Th>Case</Th>
                    <Th>Created</Th>
                    <Th>Ends</Th>
                    <Th>Lifted</Th>
                  </>
                }
              >
                {data.pauses.map((pause) => (
                  <Tr key={pause.id}>
                    <Td>
                      {pause.user_id ? (
                        <CellLink href={`/users/${pause.user_id}`}>
                          User {short(pause.user_id)}
                        </CellLink>
                      ) : (
                        words(pause.scope)
                      )}
                    </Td>
                    <Td>
                      <Badge tone={pause.active ? "warning" : "neutral"}>
                        {pause.active ? "Active" : "Ended"}
                      </Badge>
                    </Td>
                    <Td muted>{words(pause.reason)}</Td>
                    <Td muted>{pause.case_reference ?? "-"}</Td>
                    <Td>
                      <When at={pause.created_at} />
                    </Td>
                    <Td>
                      <When at={pause.expires_at} />
                    </Td>
                    <Td>
                      <When at={pause.lifted_at} />
                    </Td>
                  </Tr>
                ))}
              </Table>
            )}
          </Panel>
          {canPause && active.length ? (
            <Panel title="Lift a pause">
              <div className="space-y-4">
                {active.map((pause) => (
                  <ActionForm
                    key={pause.id}
                    path={`/admin/panel/outreach/pauses/${pause.id}/lift`}
                    back={back}
                    label="Lift pause"
                    description={
                      <>
                        {pause.user_id ? `User ${short(pause.user_id)}` : "All accounts"}, ends{" "}
                        <When at={pause.expires_at} />
                      </>
                    }
                  />
                ))}
              </div>
            </Panel>
          ) : null}
          {canPause ? (
            <Panel title="Pause sending">
              <ActionForm
                path="/admin/panel/outreach/pauses"
                back={back}
                label="Pause sending"
                danger
                description="Leave the user id empty to pause all accounts."
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="User id" hint="Empty means everyone" className="sm:col-span-2">
                    <Input dense name="f_user_id" autoComplete="off" pattern="[0-9a-fA-F\-]{36}" />
                  </Field>
                  <Field label="Hours (1 to 72)">
                    <Input
                      dense
                      type="number"
                      name="f_hours"
                      min={1}
                      max={72}
                      step={1}
                      required
                      defaultValue={24}
                    />
                  </Field>
                </div>
              </ActionForm>
            </Panel>
          ) : null}
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
