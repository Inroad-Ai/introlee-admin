import { When } from "@/app/(admin)/(panel)/_components/Values";
import { count, words } from "@/app/(admin)/(panel)/_lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, Dash, Table, Td, Th, Tr } from "@/components/ui/Table";

import type { Sourcing } from "./_types";

/** What is held now. Kinds with no rows are named in one line, not listed. */
export function StoredData({ data }: { data: Sourcing }) {
  const intakes = data.intakes ?? [];
  const held = intakes.filter((row) => row.rows > 0).sort((a, b) => b.rows - a.rows);
  const empty = intakes.filter((row) => row.rows === 0).map((row) => row.label);
  return (
    <>
      <div className={`grid gap-6 ${data.registers?.length ? "xl:grid-cols-2" : ""}`}>
        <Panel flush title="Stored data" description="Everything held now, newest date included">
          {held.length ? (
            <Table
              caption="Stored data"
              minWidth="min-w-[30rem]"
              head={
                <>
                  <Th>Kind</Th>
                  <Th align="right">Rows</Th>
                  <Th align="right">Last day</Th>
                  <Th>Newest</Th>
                </>
              }
            >
              {held.map((row) => (
                <Tr key={row.table}>
                  <Td>{row.label}</Td>
                  <Td numeric>{count(row.rows)}</Td>
                  <Td numeric>{row.last_day ? count(row.last_day) : <Dash />}</Td>
                  <Td>
                    <When at={row.last_at} />
                  </Td>
                </Tr>
              ))}
            </Table>
          ) : (
            <EmptyState className="px-5 pb-5">Nothing is stored yet.</EmptyState>
          )}
          {held.length && empty.length ? (
            <p className="border-t border-line px-5 py-4 text-xs text-ink-faint">
              Nothing stored yet: {empty.join(", ")}.
            </p>
          ) : null}
        </Panel>
        {data.registers?.length ? (
          <Panel
            flush
            title="Found companies"
            description="Companies each register or search found, and how many still wait"
          >
            <Table
              caption="Found companies"
              minWidth="min-w-[34rem]"
              head={
                <>
                  <Th>Found by</Th>
                  <Th align="right">Companies</Th>
                  <Th align="right">With a website</Th>
                  <Th align="right">Waiting</Th>
                  <Th>Newest</Th>
                </>
              }
            >
              {data.registers.map((row) => (
                <Tr key={row.source}>
                  <Td>{words(row.source)}</Td>
                  <Td numeric>{count(row.rows)}</Td>
                  <Td numeric>{row.with_domain ? count(row.with_domain) : <Dash />}</Td>
                  <Td numeric>{row.unprocessed ? count(row.unprocessed) : <Dash />}</Td>
                  <Td>
                    <When at={row.last_at} />
                  </Td>
                </Tr>
              ))}
            </Table>
          </Panel>
        ) : null}
      </div>
      {data.hn_threads?.length ? (
        <Panel flush title="Hacker News threads" description="The newest monthly hiring threads">
          <Table
            caption="Hacker News threads"
            minWidth="min-w-[48rem]"
            head={
              <>
                <Th>Month</Th>
                <Th>Thread</Th>
                <Th>Last check</Th>
                <Th>Result</Th>
                <Th>Finished</Th>
              </>
            }
          >
            {data.hn_threads.map((row) => (
              <Tr key={row.thread_id}>
                <Td>{row.month?.slice(0, 7) ?? <Dash />}</Td>
                <Td muted>{row.thread_id}</Td>
                <Td>
                  <CellStack
                    title={<When at={row.last_poll_started_at} />}
                    detail={row.last_poll_kind ? words(row.last_poll_kind) : undefined}
                  />
                </Td>
                <Td>
                  {row.last_poll_outcome ? (
                    <CellStack
                      title={<StatusBadge status={row.last_poll_outcome} />}
                      detail={row.last_failure_code ?? undefined}
                    />
                  ) : (
                    <Dash />
                  )}
                </Td>
                <Td>
                  <When at={row.final_pass_at} />
                </Td>
              </Tr>
            ))}
          </Table>
        </Panel>
      ) : null}
    </>
  );
}
