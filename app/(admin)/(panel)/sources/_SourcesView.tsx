import { ActionForm } from "@/app/(admin)/(panel)/_components/ActionForm";
import { Flash } from "@/app/(admin)/(panel)/_components/Flash";
import { PeerNotice } from "@/app/(admin)/(panel)/_components/Peer";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { Facts, Pairs, When, Yes } from "@/app/(admin)/(panel)/_components/Values";
import { currentAdmin, panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, words } from "@/app/(admin)/(panel)/_lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { can } from "@/lib/permissions";

import { SourcingSections } from "./_SourcingSections";
import type { Intelligence, Sourcing } from "./_types";

export async function SourcesView({
  searchParams,
  view = "sources",
}: {
  searchParams: Promise<{ done?: string; error?: string }>;
  view?: "sources" | "web" | "configuration" | "opportunities";
}) {
  const pathname = {
    sources: "/sources",
    web: "/live-search",
    configuration: "/configuration",
    opportunities: "/opportunities",
  }[view];
  const heading = {
    sources: ["Data sources", "Is every feed fresh and inside its quota?"],
    web: ["Live search", "Are web providers working and how many credits are left?"],
    configuration: ["Configuration", "How is each service set up? Read only."],
    opportunities: ["Opportunities", "Is matching producing good opportunities?"],
  }[view];
  const search = await searchParams;
  const token = await requireToken();
  try {
    const [data, admin] = await Promise.all([
      panelGet(token, "/admin/panel/sources"),
      currentAdmin(token),
    ]);
    const sourcing = data.sourcing as Sourcing | null;
    const intelligence = data.intelligence as Intelligence | null;
    const build = intelligence?.last_build;
    const counts = intelligence?.counts;
    return (
      <>
        <PageHeader title={heading[0]} description={heading[1]} />
        <div className="space-y-6">
          <Flash search={search} />
          <PeerNotice
            peers={data.peers.filter(
              (peer) =>
                peer.service ===
                (view === "opportunities" ? "inroad-intelligence" : "inroad-sourcing"),
            )}
          />
          {sourcing && view !== "opportunities" ? (
            <SourcingSections data={sourcing} section={view} />
          ) : null}
          {intelligence && view === "opportunities" ? (
            <>
              <Panel
                title="Opportunity feed"
                description={
                  intelligence.checked_at ? (
                    <>
                      Checked <When at={intelligence.checked_at} />
                    </>
                  ) : undefined
                }
              >
                <Facts
                  rows={[
                    [
                      "Job state",
                      intelligence.job_state ? (
                        <StatusBadge key="state" status={intelligence.job_state} />
                      ) : null,
                    ],
                    ["Matching", <Yes key="matching" value={intelligence.matching_enabled} />],
                    [
                      "Last build",
                      build ? (
                        <StatusBadge key="build" status={build.success ? "succeeded" : "failed"} />
                      ) : (
                        "Never"
                      ),
                    ],
                    ["Build started", <When key="started" at={build?.started_at} />],
                    ["Build finished", <When key="finished" at={build?.finished_at} />],
                    ["Build error", build?.error],
                    ["Build report", <Pairs key="report" value={build?.report} />],
                  ]}
                />
              </Panel>
              <Panel title="Counts">
                <Facts
                  rows={[
                    ["Opportunities", count(counts?.opportunities)],
                    ["Current", count(counts?.current)],
                    ["Newest seen", <When key="newest" at={counts?.newest_observed} />],
                    ["Last taken in", <When key="ingested" at={counts?.last_ingested} />],
                    ["Matches", count(counts?.matches)],
                    ["Last match", <When key="match" at={counts?.last_match} />],
                    ["Profiles", count(counts?.profiles)],
                    ["Last profile match", <When key="profile" at={counts?.last_profile_match} />],
                    ["Feedback", count(counts?.feedback)],
                  ]}
                />
              </Panel>
              <div className="grid gap-6 lg:grid-cols-2">
                <Panel flush title="Positions read">
                  {intelligence.cursors?.length ? (
                    <Table
                      caption="Positions read"
                      minWidth="min-w-[24rem]"
                      head={
                        <>
                          <Th>Name</Th>
                          <Th>Read up to</Th>
                          <Th>Updated</Th>
                        </>
                      }
                    >
                      {intelligence.cursors.map((cursor) => (
                        <Tr key={cursor.name}>
                          <Td>{words(cursor.name)}</Td>
                          <Td>
                            <When at={cursor.position_at} />
                          </Td>
                          <Td>
                            <When at={cursor.updated_at} />
                          </Td>
                        </Tr>
                      ))}
                    </Table>
                  ) : (
                    <EmptyState className="px-5 pb-5">Nothing recorded.</EmptyState>
                  )}
                </Panel>
                <Panel flush title="By signal type">
                  {intelligence.by_signal_type?.length ? (
                    <Table
                      caption="By signal type"
                      minWidth="min-w-[24rem]"
                      head={
                        <>
                          <Th>Type</Th>
                          <Th align="right">Count</Th>
                          <Th>Newest</Th>
                        </>
                      }
                    >
                      {intelligence.by_signal_type.map((row) => (
                        <Tr key={row.signal_type}>
                          <Td>{words(row.signal_type)}</Td>
                          <Td numeric>{count(row.n)}</Td>
                          <Td>
                            <When at={row.last_at} />
                          </Td>
                        </Tr>
                      ))}
                    </Table>
                  ) : (
                    <EmptyState className="px-5 pb-5">Nothing recorded.</EmptyState>
                  )}
                </Panel>
              </div>
            </>
          ) : null}
          {view === "opportunities" && can(admin.permissions, "intel.rebuild_feed") ? (
            <Panel title="Rebuild the feed">
              <ActionForm
                path="/admin/panel/intelligence/rebuild"
                back={pathname}
                label="Rebuild feed"
                description="Queues a full rebuild. Nothing happens twice if one is already queued or running."
              />
            </Panel>
          ) : null}
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, pathname);
  }
}
