import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { Facts, When, Yes } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { words } from "@/app/(admin)/(panel)/_lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default async function MessagePage({
  params,
}: {
  params: Promise<{ userId: string; draftId: string }>;
}) {
  const { userId, draftId } = await params;
  const token = await requireToken();
  const back = `/users/${encodeURIComponent(userId)}?tab=messages`;
  try {
    const data = await panelGet(
      token,
      "/admin/panel/users/{user_id}/outreach/{draft_id}/decisions",
      {
        path: { user_id: userId, draft_id: draftId },
      },
    );
    return (
      <>
        <PageHeader
          title={`${words(data.channel)} message #${data.sequence_index + 1}`}
          description="Each decision about sending this message. The text is not shown."
          back={{ href: back, label: "Messages" }}
          actions={<StatusBadge status={data.delivery} />}
        />
        <div className="space-y-6">
          {data.delivery === "delivery_unknown" ? (
            <Notice tone="error" boxed>
              We do not know if this message was delivered. Do not resend in bulk; check the mailbox
              for this one first.
            </Notice>
          ) : null}
          <Panel title="Facts">
            <Facts
              rows={[
                ["Next step", data.next_step],
                ["Sending mode", words(data.sending_mode)],
                ["Address type", data.address_class ? words(data.address_class) : null],
                ["Address confidence", data.address_confidence],
                ["Blocked from sending", <Yes key="suppressed" value={data.suppressed} />],
                ["Block reason", data.suppression_reason ? words(data.suppression_reason) : null],
                ["Goal id", data.goal_id],
                ["Person id", data.person_id],
              ]}
            />
          </Panel>
          <Panel title="Timeline">
            {data.events.length === 0 ? (
              <EmptyState>No decisions recorded.</EmptyState>
            ) : (
              <ol className="space-y-4">
                {data.events.map((event, index) => (
                  <li key={index} className="border-l-2 border-line pl-4 text-sm">
                    <p>
                      <span className="font-sans-semibold text-ink">{words(event.step)}</span>:{" "}
                      {event.decision}
                    </p>
                    {event.reason ? <p className="text-ink-muted">{event.reason}</p> : null}
                    <p className="text-xs text-ink-faint">
                      <When at={event.at} /> · from {event.source}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, back);
  }
}
