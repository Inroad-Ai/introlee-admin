import { PeerNotice } from "@/app/(admin)/(panel)/_components/Peer";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { Facts, When } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, words } from "@/app/(admin)/(panel)/_lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Table, Td, Th, Tr } from "@/components/ui/Table";

/** What sourcing sends for one company; the API types it as a plain object. */
type Shared = {
  names?: string[] | null;
  lead_sources?: string[] | null;
  open_jobs?: number | null;
  signals?: number | null;
  sources?: { key: string; rows: number; last_at: string | null }[] | null;
  research_runs?: Record<string, unknown>[] | null;
  postings?: {
    open?: number | null;
    closed?: number | null;
    last_seen?: string | null;
    last_scan?: string | null;
    last_scan_outcome?: string | null;
  } | null;
  conflicting_domains?: string[] | null;
  evidence?:
    | {
        signal_type: string;
        title: string | null;
        claim_source: string | null;
        evidence_check: string | null;
        lifecycle_status: string | null;
        first_observed_at: string | null;
        last_observed_at: string | null;
      }[]
    | null;
};

/** Research runs have no fixed shape, so show their fields as pairs. */
function fields(row: Record<string, unknown>): string {
  return Object.entries(row)
    .filter(([, value]) => value !== null && typeof value !== "object")
    .map(([key, value]) => `${key.replace(/_/g, " ")}: ${String(value)}`)
    .join(" · ");
}

export default async function CompanyPage({ params }: { params: Promise<{ domain: string }> }) {
  const domain = decodeURIComponent((await params).domain);
  const token = await requireToken();
  const path = `/companies/${encodeURIComponent(domain)}`;
  try {
    const data = await panelGet(token, "/admin/panel/companies/{domain}", { path: { domain } });
    const shared = data.shared as Shared | null;
    return (
      <>
        <PageHeader
          title={data.domain}
          description={shared?.names?.join(", ") || undefined}
          back={{ href: "/companies", label: "Companies" }}
        />
        <div className="space-y-6">
          <PeerNotice peers={[data.peer]} />
          <Panel title="In Introlee" description="What this service holds itself.">
            <Facts
              rows={[
                ["Goals affected", count(data.affected_goals)],
                ["Users affected", count(data.affected_users)],
                ["Research runs", count(data.research_runs_here)],
                ["Last researched", <When key="last" at={data.last_researched_at} />],
              ]}
            />
            {data.stages.length ? (
              <ul className="mt-4 space-y-1 text-sm">
                {data.stages.map((stage) => (
                  <li key={stage.stage}>
                    {words(stage.stage)}: {count(stage.goals)} goals
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState className="mt-4">No goal has this company at any stage.</EmptyState>
            )}
          </Panel>
          {!shared ? (
            <Panel title="From sourcing">
              <EmptyState>Sourcing has nothing to show for this company.</EmptyState>
            </Panel>
          ) : (
            <>
              <Panel title="From sourcing">
                <Facts
                  rows={[
                    ["Lead sources", shared.lead_sources?.join(", ") || "None"],
                    ["Open jobs", count(shared.open_jobs)],
                    ["Signals", count(shared.signals)],
                    ["Postings open", count(shared.postings?.open)],
                    ["Postings closed", count(shared.postings?.closed)],
                    ["Last seen", <When key="seen" at={shared.postings?.last_seen} />],
                    ["Last scan", <When key="scan" at={shared.postings?.last_scan} />],
                    [
                      "Last scan result",
                      shared.postings?.last_scan_outcome
                        ? words(shared.postings.last_scan_outcome)
                        : null,
                    ],
                    ["Conflicting domains", shared.conflicting_domains?.join(", ") || "None"],
                  ]}
                />
              </Panel>
              <Panel flush title="Source freshness">
                {shared.sources?.length ? (
                  <Table
                    caption="Source freshness"
                    head={
                      <>
                        <Th>Source</Th>
                        <Th align="right">Rows</Th>
                        <Th>Last seen</Th>
                      </>
                    }
                  >
                    {shared.sources.map((source) => (
                      <Tr key={source.key}>
                        <Td>{words(source.key)}</Td>
                        <Td numeric>{count(source.rows)}</Td>
                        <Td>
                          <When at={source.last_at} />
                        </Td>
                      </Tr>
                    ))}
                  </Table>
                ) : (
                  <EmptyState className="px-5 pb-5">No sources.</EmptyState>
                )}
              </Panel>
              <Panel title="Research runs in sourcing">
                {shared.research_runs?.length ? (
                  <ul className="space-y-2 text-sm text-ink-muted">
                    {shared.research_runs.map((run, index) => (
                      <li key={index}>{fields(run)}</li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState>No research runs.</EmptyState>
                )}
              </Panel>
              <Panel flush title="Evidence">
                {shared.evidence?.length ? (
                  <Table
                    caption="Evidence"
                    minWidth="min-w-[64rem]"
                    head={
                      <>
                        <Th>Signal</Th>
                        <Th>Title</Th>
                        <Th>Claimed by</Th>
                        <Th>Check</Th>
                        <Th>State</Th>
                        <Th>First seen</Th>
                        <Th>Last seen</Th>
                      </>
                    }
                  >
                    {shared.evidence.map((item, index) => (
                      <Tr key={index}>
                        <Td>{words(item.signal_type)}</Td>
                        <Td>{item.title ?? "-"}</Td>
                        <Td muted>{words(item.claim_source)}</Td>
                        <Td muted>{words(item.evidence_check)}</Td>
                        <Td muted>{words(item.lifecycle_status)}</Td>
                        <Td>
                          <When at={item.first_observed_at} />
                        </Td>
                        <Td>
                          <When at={item.last_observed_at} />
                        </Td>
                      </Tr>
                    ))}
                  </Table>
                ) : (
                  <EmptyState className="px-5 pb-5">No evidence.</EmptyState>
                )}
              </Panel>
            </>
          )}
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, path);
  }
}
