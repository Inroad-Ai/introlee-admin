import { When, Yes } from "@/app/(admin)/(panel)/_components/Values";
import { count, seconds, words } from "@/app/(admin)/(panel)/_lib/format";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { CellStack, Table, Td, Th, Tr } from "@/components/ui/Table";

import type { Sourcing } from "./_types";

const Empty = () => <EmptyState className="px-5 pb-5">Nothing recorded.</EmptyState>;

export function SourcingSections({
  data,
  section = "all",
}: {
  data: Sourcing;
  section?: "all" | "sources" | "web" | "configuration";
}) {
  const investors = data.investors;
  return (
    <>
      {section === "all" || section === "sources" ? (
        <Panel
          flush
          title="Runs in the last 7 days"
          description={
            data.checked_at ? (
              <>
                Checked <When at={data.checked_at} />
              </>
            ) : undefined
          }
        >
          {data.runs_7d?.length ? (
            <Table
              caption="Runs in the last 7 days"
              minWidth="min-w-[64rem]"
              head={
                <>
                  <Th>Work</Th>
                  <Th align="right">Total</Th>
                  <Th align="right">Succeeded</Th>
                  <Th align="right">Failed</Th>
                  <Th align="right">Active</Th>
                  <Th align="right">Typical time</Th>
                  <Th>Last success</Th>
                  <Th>Errors</Th>
                </>
              }
            >
              {data.runs_7d.map((row) => (
                <Tr key={row.table}>
                  <Td>
                    <CellStack
                      title={row.label}
                      detail={
                        Object.entries(row.statuses ?? {})
                          .map(([key, n]) => `${key}: ${n}`)
                          .join(" · ") || undefined
                      }
                    />
                  </Td>
                  <Td numeric>{count(row.total)}</Td>
                  <Td numeric>{count(row.succeeded)}</Td>
                  <Td numeric>{count(row.failed)}</Td>
                  <Td numeric>{count(row.active)}</Td>
                  <Td numeric>{seconds(row.p50_seconds)}</Td>
                  <Td>
                    <When at={row.last_success} />
                  </Td>
                  <Td muted>
                    {row.errors
                      ?.map((error) => `${error.code ?? "no code"} (${error.n})`)
                      .join(", ") || "-"}
                  </Td>
                </Tr>
              ))}
            </Table>
          ) : (
            <Empty />
          )}
        </Panel>
      ) : null}
      {section === "all" || section === "sources" ? (
        <Panel flush title="Intakes">
          {data.intakes?.length ? (
            <Table
              caption="Intakes"
              head={
                <>
                  <Th>Intake</Th>
                  <Th align="right">Rows</Th>
                  <Th align="right">Last day</Th>
                  <Th>Newest</Th>
                </>
              }
            >
              {data.intakes.map((row) => (
                <Tr key={row.table}>
                  <Td>{row.label}</Td>
                  <Td numeric>{count(row.rows)}</Td>
                  <Td numeric>{count(row.last_day)}</Td>
                  <Td>
                    <When at={row.last_at} />
                  </Td>
                </Tr>
              ))}
            </Table>
          ) : (
            <Empty />
          )}
        </Panel>
      ) : null}
      {section === "all" || section === "sources" ? (
        <Panel flush title="Registers">
          {data.registers?.length ? (
            <Table
              caption="Registers"
              head={
                <>
                  <Th>Register</Th>
                  <Th align="right">Rows</Th>
                  <Th align="right">With a domain</Th>
                  <Th align="right">Not processed</Th>
                  <Th>Newest</Th>
                </>
              }
            >
              {data.registers.map((row) => (
                <Tr key={row.source}>
                  <Td>{words(row.source)}</Td>
                  <Td numeric>{count(row.rows)}</Td>
                  <Td numeric>{count(row.with_domain)}</Td>
                  <Td numeric>{count(row.unprocessed)}</Td>
                  <Td>
                    <When at={row.last_at} />
                  </Td>
                </Tr>
              ))}
            </Table>
          ) : (
            <Empty />
          )}
        </Panel>
      ) : null}
      {section === "all" || section === "web" ? (
        <Panel
          flush
          title="Web providers"
          description={`Search order: ${data.web_search_order?.join(", ") || "none"}. Read order: ${data.web_read_order?.join(", ") || "none"}.`}
        >
          {data.web_providers?.length ? (
            <Table
              caption="Web providers"
              minWidth="min-w-[60rem]"
              head={
                <>
                  <Th>Provider</Th>
                  <Th>Can do</Th>
                  <Th>In use</Th>
                  <Th align="right">Keys</Th>
                  <Th align="right">Out of credits</Th>
                  <Th align="right">Refused</Th>
                  <Th align="right">Answered today</Th>
                  <Th>Paused</Th>
                </>
              }
            >
              {data.web_providers.map((row) => (
                <Tr key={row.name}>
                  <Td>{words(row.name)}</Td>
                  <Td muted>
                    {[row.can_search && "search", row.can_read && "read"]
                      .filter(Boolean)
                      .join(", ") || "-"}
                  </Td>
                  <Td muted>
                    {[row.in_search_order && "search", row.in_read_order && "read"]
                      .filter(Boolean)
                      .join(", ") || "-"}
                  </Td>
                  <Td numeric>{count(row.keys)}</Td>
                  <Td numeric>{count(row.keys_out_of_credits)}</Td>
                  <Td numeric>{count(row.keys_refused)}</Td>
                  <Td numeric>{count(row.answered_today)}</Td>
                  <Td>
                    <Yes value={row.breaker_open} />
                  </Td>
                </Tr>
              ))}
            </Table>
          ) : (
            <Empty />
          )}
        </Panel>
      ) : null}
      {section === "all" || section === "web" ? (
        <Panel flush title="Quotas">
          {data.quotas?.length ? (
            <Table
              caption="Quotas"
              head={
                <>
                  <Th>Source</Th>
                  <Th>Period</Th>
                  <Th>Started</Th>
                  <Th align="right">Used</Th>
                  <Th>Updated</Th>
                </>
              }
            >
              {data.quotas.map((row) => (
                <Tr key={`${row.source}-${row.period}-${row.period_start}`}>
                  <Td>{words(row.source)}</Td>
                  <Td muted>{words(row.period)}</Td>
                  <Td>
                    <When at={row.period_start} dateOnly />
                  </Td>
                  <Td numeric>{count(row.used)}</Td>
                  <Td>
                    <When at={row.updated_at} />
                  </Td>
                </Tr>
              ))}
            </Table>
          ) : (
            <Empty />
          )}
        </Panel>
      ) : null}
      {section === "all" || section === "sources" ? (
        <Panel flush title="Hacker News threads">
          {data.hn_threads?.length ? (
            <Table
              caption="Hacker News threads"
              minWidth="min-w-[56rem]"
              head={
                <>
                  <Th>Thread</Th>
                  <Th>Month</Th>
                  <Th>Last check</Th>
                  <Th>Result</Th>
                  <Th>Failure</Th>
                  <Th>Final pass</Th>
                </>
              }
            >
              {data.hn_threads.map((row) => (
                <Tr key={row.thread_id}>
                  <Td>{row.thread_id}</Td>
                  <Td muted>{row.month ?? "-"}</Td>
                  <Td>
                    <CellStack
                      title={<When at={row.last_poll_started_at} />}
                      detail={row.last_poll_kind ? words(row.last_poll_kind) : undefined}
                    />
                  </Td>
                  <Td muted>{words(row.last_poll_outcome)}</Td>
                  <Td muted>{row.last_failure_code ?? "-"}</Td>
                  <Td>
                    <When at={row.final_pass_at} />
                  </Td>
                </Tr>
              ))}
            </Table>
          ) : (
            <Empty />
          )}
        </Panel>
      ) : null}
      {section === "all" || section === "configuration" ? (
        <Panel title="Investors and source switches">
          <p className="text-sm">
            {investors ? (
              <>
                {count(investors.investors)} investors, {count(investors.not_ok)} with problems.
                Newest: <When at={investors.last_at} />
              </>
            ) : (
              "No investor data."
            )}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Source switches">
            {Object.entries(data.flags ?? {}).map(([name, on]) => (
              <li key={name}>
                <Badge tone={on ? "success" : "neutral"} dot>
                  {words(name)}: {on ? "on" : "off"}
                </Badge>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </>
  );
}
