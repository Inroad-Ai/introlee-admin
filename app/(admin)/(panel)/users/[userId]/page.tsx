import Link from "next/link";

import { Flash } from "@/app/(admin)/(panel)/_components/Flash";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { Facts, When } from "@/app/(admin)/(panel)/_components/Values";
import { currentAdmin, panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, words } from "@/app/(admin)/(panel)/_lib/format";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TabLinks } from "@/components/ui/SegmentedLinks";
import { hrefWith } from "@/lib/hrefs";

import { ActionsTab } from "./_components/ActionsTab";
import {
  auditTab,
  companiesTab,
  connectionsTab,
  goalsTab,
  learningTab,
  messagesTab,
  notificationsTab,
  onboardingSection,
  peopleTab,
  todayTab,
  type TabSearch,
} from "./_components/tabs";

const TABS = [
  ["summary", "Account"],
  ["goals", "Goals"],
  ["companies", "Journey results"],
  ["people", "People"],
  ["today", "Today"],
  ["messages", "Messages"],
  ["connections", "Connections and keys"],
  ["learning", "Learning"],
  ["notifications", "Notifications"],
  ["audit", "Audit"],
  ["actions", "Actions"],
] as const;

export default async function UserPage({
  params,
  searchParams,
}: {
  params: Promise<{ userId: string }>;
  searchParams: Promise<TabSearch>;
}) {
  const [{ userId }, search] = await Promise.all([params, searchParams]);
  const token = await requireToken();
  const path = `/users/${encodeURIComponent(userId)}`;
  const tab = TABS.find(([key]) => key === search.tab)?.[0] ?? "summary";
  try {
    const [user, admin] = await Promise.all([
      panelGet(token, "/admin/panel/users/{user_id}", { path: { user_id: userId } }),
      currentAdmin(token),
    ]);
    const context = { token, userId, path, search };
    let body;
    if (tab === "summary") body = await onboardingSection(context);
    else if (tab === "goals") body = await goalsTab(context);
    else if (tab === "companies") body = await companiesTab(context);
    else if (tab === "people") body = await peopleTab(context);
    else if (tab === "today") body = await todayTab(context);
    else if (tab === "messages") body = await messagesTab(context);
    else if (tab === "connections") body = await connectionsTab(context);
    else if (tab === "learning") body = await learningTab(context);
    else if (tab === "notifications") body = await notificationsTab(context);
    else if (tab === "audit") body = await auditTab(context);
    else body = <ActionsTab user={user} permissions={admin.permissions} path={path} />;
    return (
      <>
        <PageHeader
          title={user.name_masked ?? user.email ?? user.email_masked ?? "User"}
          description={user.email ?? user.email_masked ?? undefined}
          back={{ href: "/users", label: "People" }}
          actions={
            <>
              <Badge tone={user.verified ? "success" : "warning"}>
                {user.verified ? "Verified" : "Not verified"}
              </Badge>
              {user.disabled ? <Badge tone="rose">Disabled</Badge> : null}
              {user.outreach_paused ? <Badge tone="warning">Outreach paused</Badge> : null}
            </>
          }
        />
        <div className="space-y-6">
          <Flash search={search} />
          <TabLinks
            label="Sections"
            items={TABS.map(([key, label]) => ({
              href: hrefWith(path, {}, { tab: key === "summary" ? undefined : key }),
              label,
              active: tab === key,
            }))}
          />
          <Panel title="Account">
            <Facts
              rows={[
                ["User id", user.id],
                ["Sign-in methods", user.sign_in.map(words).join(", ") || "None"],
                [
                  "Active goals",
                  `${count(user.active_goals)} of ${count(user.goal_limit)} allowed (${count(user.goals_total)} in total)`,
                ],
                ["Joined", <When key="joined" at={user.created_at} />],
                ["Disabled since", <When key="disabled" at={user.disabled_at} />],
                [
                  "Last success",
                  user.last_success_at ? (
                    <span key="success">
                      {words(user.last_success_kind)} · <When at={user.last_success_at} />
                    </span>
                  ) : null,
                ],
                [
                  "Latest failure",
                  user.latest_failure ? (
                    <Link
                      key="failure"
                      className="text-signal-teal hover:underline"
                      href={`/runs/${user.latest_failure.run_id}`}
                    >
                      {words(user.latest_failure.kind)}
                      {user.latest_failure.error_code ? ` (${user.latest_failure.error_code})` : ""}
                    </Link>
                  ) : null,
                ],
              ]}
            />
          </Panel>
          {body}
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, path);
  }
}
