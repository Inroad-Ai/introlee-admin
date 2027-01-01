import { DaysTabs } from "@/app/(admin)/(panel)/_components/DaysTabs";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { RunsNav } from "@/app/(admin)/(panel)/_components/RunsNav";
import { When } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, short, words } from "@/app/(admin)/(panel)/_lib/format";
import { days } from "@/app/(admin)/(panel)/_lib/reasons";
import { EmptyReadState } from "@/components/composed/ReadState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { CellLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { hrefWith } from "@/lib/hrefs";

const PATH = "/runs/failures";

export default async function FailuresPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  const range = days(search.days);
  try {
    const data = await panelGet(token, "/admin/panel/failures", { query: { days: range } });
    return (
      <>
        <PageHeader
          title="Failures"
          description="Failed work grouped by kind and error."
          actions={<DaysTabs pathname={PATH} search={search} value={range} />}
        />
        <div className="space-y-6">
          <RunsNav active={PATH} />
          <Panel flush title="Run failures">
            {data.groups.length === 0 ? (
              <EmptyReadState resource="failures" description="No run failed in this time range." />
            ) : (
              <Table
                caption="Run failures"
                minWidth="min-w-[60rem]"
                head={
                  <>
                    <Th>Kind</Th>
                    <Th>Error</Th>
                    <Th align="right">Runs</Th>
                    <Th align="right">Users</Th>
                    <Th>First seen</Th>
                    <Th>Last seen</Th>
                    <Th>Examples</Th>
                  </>
                }
              >
                {data.groups.map((group) => (
                  <Tr key={`${group.kind}-${group.error_code}`}>
                    <Td>
                      <CellLink
                        href={hrefWith(
                          "/runs",
                          {},
                          {
                            kind: group.kind,
                            status: "failed",
                            error_code: group.error_code ?? undefined,
                            days: range,
                          },
                        )}
                      >
                        {words(group.kind)}
                      </CellLink>
                    </Td>
                    <Td muted>{group.error_code ?? "No code"}</Td>
                    <Td numeric>{count(group.count)}</Td>
                    <Td numeric>{count(group.users)}</Td>
                    <Td>
                      <When at={group.first_seen} />
                    </Td>
                    <Td>
                      <When at={group.last_seen} />
                    </Td>
                    <Td>
                      <span className="flex flex-wrap gap-2">
                        {group.sample_run_ids.map((id) => (
                          <CellLink key={id} href={`/runs/${id}`}>
                            {short(id)}
                          </CellLink>
                        ))}
                      </span>
                    </Td>
                  </Tr>
                ))}
              </Table>
            )}
          </Panel>
          <Panel flush title="Background job failures">
            {data.job_failures.length === 0 ? (
              <EmptyReadState
                resource="job failures"
                description="No background job failed in this time range."
              />
            ) : (
              <Table
                caption="Job failures"
                head={
                  <>
                    <Th>Job</Th>
                    <Th align="right">Failures</Th>
                    <Th>Last seen</Th>
                    <Th>Last error</Th>
                  </>
                }
              >
                {data.job_failures.map((job) => (
                  <Tr key={job.function}>
                    <Td>
                      <CellLink
                        href={hrefWith(
                          "/runs/jobs",
                          {},
                          { function: job.function, status: "failed", days: range },
                        )}
                      >
                        {words(job.function)}
                      </CellLink>
                    </Td>
                    <Td numeric>{count(job.count)}</Td>
                    <Td>
                      <When at={job.last_seen} />
                    </Td>
                    <Td muted>{job.last_error ?? "-"}</Td>
                  </Tr>
                ))}
              </Table>
            )}
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
