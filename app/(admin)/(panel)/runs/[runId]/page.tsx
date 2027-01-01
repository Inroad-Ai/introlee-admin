import Link from "next/link";

import { ActionForm } from "@/app/(admin)/(panel)/_components/ActionForm";
import { Flash } from "@/app/(admin)/(panel)/_components/Flash";
import { RunInput, RunOutput } from "@/app/(admin)/(panel)/_components/RunResult";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { Facts, Pairs, When } from "@/app/(admin)/(panel)/_components/Values";
import { currentAdmin, panelGet, requireToken, type Schemas } from "@/app/(admin)/(panel)/_lib/api";
import { millis, short, words } from "@/app/(admin)/(panel)/_lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { can } from "@/lib/permissions";

function Evidence({ items }: { items: Schemas["EvidenceRef"][] }) {
  if (items.length === 0) return <EmptyState>None recorded.</EmptyState>;
  return (
    <ul className="space-y-2 text-sm">
      {items.map((item, index) => (
        <li key={index}>
          {item.url && /^https?:\/\//i.test(item.url) ? (
            <a
              className="break-all text-signal-teal hover:underline"
              href={item.url}
              target="_blank"
              rel="noreferrer noopener"
            >
              {item.label}
            </a>
          ) : (
            <span>{item.label}</span>
          )}
          <span className="block text-xs text-ink-faint">
            {words(item.kind)}
            {item.check ? ` · check: ${words(item.check)}` : ""}
            {item.fetched_at ? (
              <>
                {" · fetched "}
                <When at={item.fetched_at} />
              </>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function RunPage({
  params,
  searchParams,
}: {
  params: Promise<{ runId: string }>;
  searchParams: Promise<{ show?: string; done?: string; error?: string; operation?: string }>;
}) {
  const [{ runId }, search] = await Promise.all([params, searchParams]);
  const token = await requireToken();
  const path = `/runs/${encodeURIComponent(runId)}`;
  try {
    const options = { path: { run_id: runId } };
    const [data, evidence, admin] = await Promise.all([
      panelGet(token, "/admin/panel/runs/{run_id}", options),
      panelGet(token, "/admin/panel/runs/{run_id}/evidence", options),
      currentAdmin(token),
    ]);
    const { run } = data;
    return (
      <>
        <PageHeader
          title={`${words(run.kind)} run`}
          description={run.subject}
          back={{ href: "/runs", label: "Runs" }}
          actions={
            run.error_code === "stopped" ? (
              <StatusBadge status="paused" label="Stopped by the person" />
            ) : (
              <StatusBadge status={run.status} />
            )
          }
        />
        <div className="space-y-6">
          <Flash search={search} />
          {run.error_code !== "stopped" && (data.error || run.error_code) ? (
            <Notice tone="error" boxed>
              {run.error_code ? `${run.error_code}: ` : ""}
              {data.error ?? "No error text recorded."}
            </Notice>
          ) : null}
          <RunInput facts={data.input} note={data.input_note} />
          <RunOutput output={data.output} run={run} path={path} show={search.show} />
          <Panel
            title="All sources"
            description={`${evidence.sources.length} pages this run read or relied on.`}
          >
            {evidence.sources.length + evidence.checks.length === 0 ? (
              <EmptyState>None recorded.</EmptyState>
            ) : (
              <details>
                <summary className="cursor-pointer text-sm text-signal-teal hover:underline">
                  Show every page and check
                </summary>
                <div className="mt-4 grid gap-6 lg:grid-cols-2">
                  <section aria-label="Pages">
                    <h3 className="mb-2 text-sm font-sans-semibold">Pages</h3>
                    <Evidence items={evidence.sources} />
                  </section>
                  <section aria-label="Checks">
                    <h3 className="mb-2 text-sm font-sans-semibold">Checks</h3>
                    <Evidence items={evidence.checks} />
                  </section>
                </div>
              </details>
            )}
          </Panel>
          {data.retryable ? (
            can(admin.permissions, "runs.retry") ? (
              <Panel title="Retry">
                <ActionForm
                  path={`/admin/panel/runs/${run.id}/retry`}
                  back={path}
                  label="Retry run"
                  description="Starts a new run with the same inputs."
                  fields={{ expected_status: "failed", idempotency_key: crypto.randomUUID() }}
                />
              </Panel>
            ) : null
          ) : data.retry_blocked_reason ? (
            <Notice tone="neutral" boxed>
              Retry is not available: {data.retry_blocked_reason}
            </Notice>
          ) : null}
          <Panel title="Run details">
            <Facts
              rows={[
                ["Run id", run.id],
                [
                  "User",
                  <Link
                    key="user"
                    className="text-signal-teal hover:underline"
                    href={`/users/${run.user_id}`}
                  >
                    {short(run.user_id)}
                  </Link>,
                ],
                [
                  "Goal",
                  run.goal_id ? (
                    <Link
                      key="goal"
                      className="text-signal-teal hover:underline"
                      href={`/users/${run.user_id}/goals/${run.goal_id}`}
                    >
                      {short(run.goal_id)}
                    </Link>
                  ) : null,
                ],
                ["Journey", data.journey ? words(data.journey) : null],
                ["Outcome", run.error_code === "stopped" ? "Stopped" : words(run.outcome)],
                ["Handed off to", run.handed_off_to],
                ["Created", <When key="created" at={run.created_at} />],
                ["Queued", <When key="queued" at={run.enqueued_at} />],
                ["Started", <When key="started" at={run.started_at} />],
                ["Finished", <When key="finished" at={run.finished_at} />],
                ["Took", millis(run.duration_ms)],
                [
                  "Agent run",
                  data.agent_job_id ? (
                    <Link
                      key="agent"
                      className="text-signal-teal hover:underline"
                      href={`/agent-observability/runs/${encodeURIComponent(data.agent_job_id)}`}
                    >
                      Open the agent run
                    </Link>
                  ) : null,
                ],
              ]}
            />
          </Panel>
          <Panel flush title="Steps">
            {data.steps.length === 0 ? (
              <EmptyState className="px-5 pb-5">No steps recorded.</EmptyState>
            ) : (
              <Table
                caption="Steps"
                minWidth="min-w-[56rem]"
                head={
                  <>
                    <Th>Step</Th>
                    <Th>Status</Th>
                    <Th>Started</Th>
                    <Th align="right">Took</Th>
                    <Th>Results</Th>
                    <Th>Error</Th>
                  </>
                }
              >
                {data.steps.map((step) => (
                  <Tr key={step.id}>
                    <Td>{words(step.name)}</Td>
                    <Td>
                      <StatusBadge status={step.status} />
                    </Td>
                    <Td>
                      <When at={step.started_at} />
                    </Td>
                    <Td numeric>{millis(step.duration_ms)}</Td>
                    <Td>
                      <Pairs value={step.output_counts} />
                    </Td>
                    <Td muted>{step.error ?? "-"}</Td>
                  </Tr>
                ))}
              </Table>
            )}
          </Panel>
          <Panel flush title="Related runs">
            {data.related.length === 0 ? (
              <EmptyState className="px-5 pb-5">No related runs.</EmptyState>
            ) : (
              <Table
                caption="Related runs"
                head={
                  <>
                    <Th>Run</Th>
                    <Th>Relation</Th>
                    <Th>Status</Th>
                    <Th>Created</Th>
                  </>
                }
              >
                {data.related.map((item) => (
                  <Tr key={item.id}>
                    <Td>
                      <CellLink href={`/runs/${item.id}`}>
                        {words(item.kind)} {short(item.id)}
                      </CellLink>
                    </Td>
                    <Td muted>{words(item.relation)}</Td>
                    <Td>
                      <StatusBadge status={item.status} />
                    </Td>
                    <Td>
                      <When at={item.created_at} />
                    </Td>
                  </Tr>
                ))}
              </Table>
            )}
          </Panel>
          <Panel flush title="Related jobs">
            {evidence.related_jobs.length === 0 ? (
              <EmptyState className="px-5 pb-5">No background jobs linked.</EmptyState>
            ) : (
              <Table
                caption="Related jobs"
                head={
                  <>
                    <Th>Job</Th>
                    <Th>Status</Th>
                    <Th>Started</Th>
                    <Th align="right">Took</Th>
                    <Th>Error</Th>
                  </>
                }
              >
                {evidence.related_jobs.map((job) => (
                  <Tr key={job.id}>
                    <Td>{words(job.function)}</Td>
                    <Td>
                      <StatusBadge status={job.status} />
                    </Td>
                    <Td>
                      <When at={job.started_at} />
                    </Td>
                    <Td numeric>{millis(job.duration_ms)}</Td>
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
    return panelError(error, path);
  }
}
