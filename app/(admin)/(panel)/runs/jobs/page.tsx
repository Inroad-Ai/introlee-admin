import { DaysTabs } from "@/app/(admin)/(panel)/_components/DaysTabs";
import { PeerNotice } from "@/app/(admin)/(panel)/_components/Peer";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { RunsNav } from "@/app/(admin)/(panel)/_components/RunsNav";
import { Pairs, When, Yes } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, millis, words } from "@/app/(admin)/(panel)/_lib/format";
import { days } from "@/app/(admin)/(panel)/_lib/reasons";
import { FilterBar } from "@/components/composed/FilterBar";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, Td, Th, Tr } from "@/components/ui/Table";

const PATH = "/runs/jobs";
const STATUSES = ["running", "succeeded", "failed", "unknown"];

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string; function?: string; status?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  const range = days(search.days);
  try {
    const data = await panelGet(token, "/admin/panel/jobs", {
      query: { days: range, function: search.function, status: search.status },
    });
    const filtered = Boolean(search.function || search.status);
    return (
      <>
        <PageHeader
          title="Jobs"
          description="Background jobs in each service, including scheduled ones."
          actions={<DaysTabs pathname={PATH} search={search} value={range} />}
        />
        <div className="space-y-6">
          <RunsNav active={PATH} />
          <PeerNotice peers={data.peers} />
          <Panel flush title="Job summary">
            {data.jobs.length === 0 ? (
              <EmptyReadState resource="jobs" />
            ) : (
              <Table
                caption="Job summary"
                minWidth="min-w-[64rem]"
                head={
                  <>
                    <Th>Service</Th>
                    <Th>Job</Th>
                    <Th>Scheduled</Th>
                    <Th align="right">Runs</Th>
                    <Th align="right">Failed</Th>
                    <Th>Last status</Th>
                    <Th>Last success</Th>
                    <Th>Last error</Th>
                  </>
                }
              >
                {data.jobs.map((job) => (
                  <Tr key={`${job.service}-${job.function}`}>
                    <Td muted>{words(job.service.replace("inroad-", ""))}</Td>
                    <Td>{words(job.function)}</Td>
                    <Td>
                      <Yes value={job.is_cron} />
                    </Td>
                    <Td numeric>{count(job.runs)}</Td>
                    <Td numeric>{count(job.failed)}</Td>
                    <Td>{job.last_status ? <StatusBadge status={job.last_status} /> : "-"}</Td>
                    <Td>
                      <When at={job.last_success_at} />
                    </Td>
                    <Td muted>{job.last_error ?? "-"}</Td>
                  </Tr>
                ))}
              </Table>
            )}
          </Panel>
          <Panel flush title="Recent job runs">
            <FilterBar
              pathname={PATH}
              search={search}
              keep={["days"]}
              labels={{ function: "Job", status: "Status" }}
            >
              <Field label="Job name" className="min-w-56 flex-1">
                <Input dense name="function" autoComplete="off" defaultValue={search.function} />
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
            </FilterBar>
            {data.recent.length === 0 ? (
              <EmptyReadState
                resource="job runs"
                resetHref={filtered ? `${PATH}?days=${range}` : undefined}
              />
            ) : (
              <Table
                caption="Recent job runs"
                minWidth="min-w-[64rem]"
                head={
                  <>
                    <Th>Job</Th>
                    <Th>Status</Th>
                    <Th align="right">Try</Th>
                    <Th>Started</Th>
                    <Th align="right">Took</Th>
                    <Th>Summary</Th>
                    <Th>Error</Th>
                  </>
                }
              >
                {data.recent.map((job) => (
                  <Tr key={job.id}>
                    <Td>{words(job.function)}</Td>
                    <Td>
                      <StatusBadge status={job.status} />
                    </Td>
                    <Td numeric>{job.job_try}</Td>
                    <Td>
                      <When at={job.started_at} />
                    </Td>
                    <Td numeric>{millis(job.duration_ms)}</Td>
                    <Td>
                      <Pairs value={job.summary} />
                    </Td>
                    <Td muted>{job.error ?? "-"}</Td>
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
