import { AuditTable } from "@/app/(admin)/(panel)/_components/AuditTable";
import { RunsTable } from "@/app/(admin)/(panel)/_components/RunsTable";
import { Facts, Pairs, When, Yes } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet } from "@/app/(admin)/(panel)/_lib/api";
import { count, short, words } from "@/app/(admin)/(panel)/_lib/format";
import { CursorPager } from "@/components/composed/CursorPager";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Badge } from "@/components/ui/Badge";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";

export type TabSearch = {
  tab?: string;
  goal_id?: string;
  cursor?: string;
  done?: string;
  error?: string;
  operation?: string;
};

type Context = { token: string; userId: string; path: string; search: TabSearch };

const options = ({ userId }: Context) => ({ path: { user_id: userId } });

const paged = (context: Context) => ({
  ...options(context),
  query: { goal_id: context.search.goal_id, cursor: context.search.cursor },
});

function Pager({
  context,
  next,
  rows,
}: {
  context: Context;
  next: string | null | undefined;
  rows: number;
}) {
  const { tab, goal_id, cursor } = context.search;
  return (
    <CursorPager
      pathname={context.path}
      search={{ tab, goal_id, cursor }}
      nextCursor={next}
      count={rows}
    />
  );
}

export async function onboardingSection(context: Context) {
  const data = await panelGet(
    context.token,
    "/admin/panel/users/{user_id}/onboarding",
    options(context),
  );
  return (
    <>
      <Panel title="Onboarding">
        <Facts
          rows={[
            ["State", <StatusBadge key="state" status={data.state} />],
            ["Step", data.step],
            ["Journey", data.journey ? words(data.journey) : null],
            ["Profile lookup", data.lookup_status ? words(data.lookup_status) : null],
            ["Sources found", data.found_sources.map(words).join(", ") || "None"],
            ["Draft expires", <When key="expires" at={data.draft_expires_at} />],
            ["Profile exists", <Yes key="profile" value={data.profile_exists} />],
            ["Resume read", <Yes key="resume" value={data.resume_parsed} />],
            ["Career read", <Yes key="career" value={data.career_parsed} />],
            ["Links given", <Pairs key="links" value={data.links} />],
            ["Missing fields", data.missing_fields.map(words).join(", ") || "None"],
          ]}
        />
      </Panel>
      <Panel flush title="Lookup runs">
        {data.lookup_runs.length === 0 ? (
          <EmptyReadState resource="lookup runs" />
        ) : (
          <RunsTable runs={data.lookup_runs} caption="Lookup runs" />
        )}
      </Panel>
    </>
  );
}

export async function goalsTab(context: Context) {
  const goals = await panelGet(
    context.token,
    "/admin/panel/users/{user_id}/goals",
    options(context),
  );
  return (
    <Panel flush title="Goals" description="Open a goal to see why it has or lacks matches.">
      {goals.length === 0 ? (
        <EmptyReadState resource="goals" />
      ) : (
        <Table
          caption="Goals"
          head={
            <>
              <Th>Goal</Th>
              <Th>Status</Th>
              <Th align="right">Priority</Th>
              <Th>Created</Th>
              <Th>Last run</Th>
            </>
          }
        >
          {goals.map((goal) => (
            <Tr key={goal.id} interactive>
              <Td>
                <CellStack
                  title={<RowLink href={`${context.path}/goals/${goal.id}`}>{goal.title}</RowLink>}
                  detail={words(goal.journey)}
                />
              </Td>
              <Td>
                <StatusBadge status={goal.status} />
              </Td>
              <Td numeric>{goal.priority}</Td>
              <Td>
                <When at={goal.created_at} dateOnly />
              </Td>
              <Td muted>
                {goal.last_run
                  ? `${words(goal.last_run.kind)}: ${words(goal.last_run.status)}`
                  : "None"}
              </Td>
            </Tr>
          ))}
        </Table>
      )}
    </Panel>
  );
}

export async function companiesTab(context: Context) {
  const data = await panelGet(
    context.token,
    "/admin/panel/users/{user_id}/companies",
    paged(context),
  );
  return (
    <Panel flush title="Companies">
      {data.items.length === 0 ? (
        <EmptyReadState resource="companies" />
      ) : (
        <Table
          caption="Companies"
          minWidth="min-w-[60rem]"
          head={
            <>
              <Th>Company</Th>
              <Th>Stage</Th>
              <Th align="right">Fit</Th>
              <Th>Hiring</Th>
              <Th>Match</Th>
              <Th>Researched</Th>
              <Th>Contacted</Th>
              <Th>Updated</Th>
            </>
          }
        >
          {data.items.map((row) => (
            <Tr key={row.id}>
              <Td>
                <CellStack title={row.domain} detail={row.fit_reasons.join(", ") || undefined} />
              </Td>
              <Td>{words(row.stage)}</Td>
              <Td numeric>{count(row.fit_score)}</Td>
              <Td muted>
                <Yes value={row.is_hiring} />
                {row.open_roles !== null ? ` · ${row.open_roles} open` : ""}
              </Td>
              <Td muted>
                <CellStack
                  title={row.matched_role_title ?? "-"}
                  detail={
                    [row.match_source, row.verified_via].filter(Boolean).join(" · ") || undefined
                  }
                />
              </Td>
              <Td>
                <Yes value={row.researched} />
              </Td>
              <Td>
                <When at={row.contacted_at} />
              </Td>
              <Td>
                <When at={row.updated_at} />
              </Td>
            </Tr>
          ))}
        </Table>
      )}
      <Pager context={context} next={data.next_cursor} rows={data.items.length} />
    </Panel>
  );
}

export async function peopleTab(context: Context) {
  const data = await panelGet(context.token, "/admin/panel/users/{user_id}/people", paged(context));
  return (
    <Panel flush title="People">
      {data.items.length === 0 ? (
        <EmptyReadState resource="people" />
      ) : (
        <Table
          caption="People"
          minWidth="min-w-[60rem]"
          head={
            <>
              <Th>Role</Th>
              <Th>Company</Th>
              <Th>Source</Th>
              <Th>Address</Th>
              <Th>Stage</Th>
              <Th>Contacted</Th>
              <Th>Replied</Th>
            </>
          }
        >
          {data.items.map((row) => (
            <Tr key={row.id}>
              <Td>
                <CellStack title={words(row.role_category)} detail={row.title ?? undefined} />
              </Td>
              <Td muted>{row.company_domain ?? "-"}</Td>
              <Td muted>
                <CellStack
                  title={row.source ?? "-"}
                  detail={
                    row.source_seen_at ? <When at={row.source_seen_at} dateOnly /> : undefined
                  }
                />
              </Td>
              <Td muted>
                <CellStack
                  title={words(row.email_state)}
                  detail={
                    [
                      row.email_provider,
                      row.email_confidence !== null ? `confidence ${row.email_confidence}` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ") || undefined
                  }
                />
              </Td>
              <Td>
                <CellStack
                  title={words(row.stage)}
                  detail={row.outcome ? words(row.outcome) : undefined}
                />
              </Td>
              <Td>
                <When at={row.contacted_at} />
              </Td>
              <Td>
                <When at={row.replied_at} />
              </Td>
            </Tr>
          ))}
        </Table>
      )}
      <Pager context={context} next={data.next_cursor} rows={data.items.length} />
    </Panel>
  );
}

export async function todayTab(context: Context) {
  const data = await panelGet(
    context.token,
    "/admin/panel/users/{user_id}/today",
    options(context),
  );
  return (
    <>
      <StatStrip
        label="Today list"
        columns={4}
        items={[
          { label: "Pending", value: count(data.pending) },
          { label: "Snoozed", value: count(data.snoozed) },
          { label: "Done", value: count(data.done) },
          { label: "Waiting for review", value: count(data.review_waiting) },
        ]}
      />
      <Panel title="Daily routine">
        <Facts
          rows={[
            ["Routine", data.routine_enabled ? "On" : "Off"],
            ["Runs at", `${data.routine_hour}:00 (${data.timezone})`],
            ["Daily limit", count(data.routine_daily_limit)],
            ["Last run", <When key="last" at={data.routine_last_run_at} />],
            ["Daily review", data.daily_review_enabled ? "On" : "Off"],
            ["Opportunity alerts", data.opportunity_alerts_enabled ? "On" : "Off"],
          ]}
        />
      </Panel>
    </>
  );
}

export async function messagesTab(context: Context) {
  const data = await panelGet(
    context.token,
    "/admin/panel/users/{user_id}/messages",
    paged(context),
  );
  return (
    <Panel
      flush
      title="Messages"
      description="Open a message to see each decision about sending it. Message text is not shown."
    >
      {data.items.length === 0 ? (
        <EmptyReadState resource="messages" />
      ) : (
        <Table
          caption="Messages"
          minWidth="min-w-[56rem]"
          head={
            <>
              <Th>Message</Th>
              <Th>State</Th>
              <Th>Scheduled</Th>
              <Th>Sent</Th>
              <Th>Replied</Th>
              <Th>Error</Th>
            </>
          }
        >
          {data.items.map((row) => (
            <Tr key={row.draft_id} interactive>
              <Td>
                <CellStack
                  title={
                    <RowLink href={`${context.path}/messages/${row.draft_id}`}>
                      {words(row.channel)} #{row.sequence_index + 1}
                    </RowLink>
                  }
                  detail={short(row.draft_id)}
                />
              </Td>
              <Td>
                <StatusBadge status={row.state} />
              </Td>
              <Td>
                <When at={row.scheduled_for} />
              </Td>
              <Td>
                <When at={row.sent_at} />
              </Td>
              <Td>
                <When at={row.replied_at} />
              </Td>
              <Td muted>{row.send_error ?? "-"}</Td>
            </Tr>
          ))}
        </Table>
      )}
      <Pager context={context} next={data.next_cursor} rows={data.items.length} />
    </Panel>
  );
}

export async function connectionsTab(context: Context) {
  const data = await panelGet(
    context.token,
    "/admin/panel/users/{user_id}/connections",
    options(context),
  );
  return (
    <>
      <Panel title="Gmail and sending">
        <Facts
          rows={[
            ["Gmail", <StatusBadge key="gmail" status={data.gmail} />],
            ["Mailbox", data.gmail_mailbox_masked],
            ["Sending mode", words(data.sending_mode)],
            ["Automatic follow-ups", data.auto_follow_ups ? "On" : "Off"],
            ["Follow-up timing", words(data.follow_up_cadence)],
          ]}
        />
      </Panel>
      <Panel flush title="Connections">
        {data.connections.length === 0 ? (
          <EmptyReadState resource="connections" />
        ) : (
          <Table
            caption="Connections"
            head={
              <>
                <Th>Provider</Th>
                <Th>Kind</Th>
                <Th>Status</Th>
                <Th>Token expires</Th>
                <Th>Last checked</Th>
                <Th>Updated</Th>
              </>
            }
          >
            {data.connections.map((row) => (
              <Tr key={`${row.provider}-${row.kind}`}>
                <Td>{words(row.provider)}</Td>
                <Td muted>{words(row.kind)}</Td>
                <Td>
                  <StatusBadge status={row.status} />
                </Td>
                <Td>
                  <When at={row.token_expires_at} />
                </Td>
                <Td>
                  <When at={row.last_validated_at} />
                </Td>
                <Td>
                  <When at={row.updated_at} />
                </Td>
              </Tr>
            ))}
          </Table>
        )}
      </Panel>
      <Panel
        flush
        title="AI assignments"
        description="Which model does each job, and whose key pays."
      >
        {data.assignments.length === 0 ? (
          <EmptyReadState resource="assignments" />
        ) : (
          <Table
            caption="AI assignments"
            head={
              <>
                <Th>Job</Th>
                <Th>Provider</Th>
                <Th>Model</Th>
                <Th>Key source</Th>
              </>
            }
          >
            {data.assignments.map((row) => (
              <Tr key={row.purpose}>
                <Td>{words(row.purpose)}</Td>
                <Td muted>{row.provider}</Td>
                <Td muted>{row.model}</Td>
                <Td>
                  <Badge>{words(row.key_source)}</Badge>
                </Td>
              </Tr>
            ))}
          </Table>
        )}
      </Panel>
    </>
  );
}

export async function learningTab(context: Context) {
  const data = await panelGet(
    context.token,
    "/admin/panel/users/{user_id}/learning",
    options(context),
  );
  return (
    <Panel title="Learning from feedback">
      <Facts
        rows={[
          ["Ratings", count(data.ratings_total)],
          ["By value", <Pairs key="by" value={data.ratings_by_value} />],
          ["Negative ratings", count(data.negative_feedback)],
          ["Ratings not yet used", count(data.unsynced_ratings)],
          ["Last rating", <When key="last" at={data.last_rating_at} />],
          ["Alert feedback waiting", count(data.notification_feedback_pending)],
        ]}
      />
    </Panel>
  );
}

export async function notificationsTab(context: Context) {
  const data = await panelGet(context.token, "/admin/panel/users/{user_id}/notifications", {
    ...options(context),
    query: { cursor: context.search.cursor },
  });
  return (
    <Panel
      flush
      title="Notifications"
      description={`Alerts are ${data.alerts_enabled ? "on" : "off"} for this person.`}
    >
      {data.items.length === 0 ? (
        <EmptyReadState resource="notifications" />
      ) : (
        <Table
          caption="Notifications"
          minWidth="min-w-[60rem]"
          head={
            <>
              <Th>Alert</Th>
              <Th>Company</Th>
              <Th>Created</Th>
              <Th>Seen</Th>
              <Th>Opened</Th>
              <Th>Researched</Th>
              <Th>Dismissed</Th>
            </>
          }
        >
          {data.items.map((row) => (
            <Tr key={row.id}>
              <Td>
                <CellStack
                  title={words(row.signal_type)}
                  detail={`${words(row.kind)} · ${row.provider}`}
                />
              </Td>
              <Td muted>{row.domain}</Td>
              <Td>
                <When at={row.created_at} />
              </Td>
              <Td>
                <When at={row.seen_at} />
              </Td>
              <Td>
                <When at={row.opened_at} />
              </Td>
              <Td>
                <When at={row.researched_at} />
              </Td>
              <Td>
                <When at={row.dismissed_at} />
              </Td>
            </Tr>
          ))}
        </Table>
      )}
      <Pager context={context} next={data.next_cursor} rows={data.items.length} />
    </Panel>
  );
}

export async function auditTab(context: Context) {
  const data = await panelGet(context.token, "/admin/panel/users/{user_id}/audit", {
    ...options(context),
    query: { cursor: context.search.cursor },
  });
  return (
    <Panel
      flush
      title="Audit trail"
      description={
        data.scope === "own"
          ? "Only your own actions on this user."
          : "Actions by all admins on this user."
      }
    >
      {data.items.length === 0 ? (
        <EmptyReadState resource="audit entries" />
      ) : (
        <AuditTable rows={data.items} />
      )}
      <Pager context={context} next={data.next_cursor} rows={data.items.length} />
    </Panel>
  );
}
