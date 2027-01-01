import { DaysTabs } from "@/app/(admin)/(panel)/_components/DaysTabs";
import { PeerNotice } from "@/app/(admin)/(panel)/_components/Peer";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, millis, usd, words } from "@/app/(admin)/(panel)/_lib/format";
import { days } from "@/app/(admin)/(panel)/_lib/reasons";
import { EmptyReadState } from "@/components/composed/ReadState";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { Table, Td, Th, Tr } from "@/components/ui/Table";

const PATH = "/ai-usage";

export default async function AiUsagePage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  const range = days(search.days);
  try {
    const data = await panelGet(token, "/admin/panel/ai-usage", { query: { days: range } });
    const calls = data.agent_usage.reduce((total, row) => total + row.calls, 0);
    const failed = data.agent_usage.reduce((total, row) => total + row.failed, 0);
    return (
      <>
        <PageHeader
          title="AI usage"
          description={`Model calls and their estimated cost. Price list version ${data.pricing_version}.`}
          actions={<DaysTabs pathname={PATH} search={search} value={range} />}
        />
        <div className="space-y-6">
          <PeerNotice peers={[data.peer]} />
          <StatStrip
            label="Totals"
            columns={3}
            items={[
              { label: "Calls", value: count(calls), hint: `${count(failed)} failed` },
              {
                label: "Estimated cost",
                value: usd(data.total_cost_usd),
                hint: "Priced calls only",
              },
              {
                label: "Calls with no price",
                value: count(data.unpriced_calls),
                hint: "Not in the cost",
              },
              {
                label: "Share paid by us",
                value:
                  data.platform_share === null || data.platform_share === undefined
                    ? "-"
                    : `${data.platform_share}%`,
              },
              { label: "Accounts with own key", value: count(data.user_key_accounts) },
              { label: "Accounts on our key", value: count(data.platform_key_accounts) },
            ]}
          />
          <Panel title="Model assignments">
            {data.assignments.length === 0 ? (
              <EmptyState>No assignments.</EmptyState>
            ) : (
              <ul className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {data.assignments.map((item) => (
                  <li key={item.key} className="flex justify-between gap-4">
                    <span>{item.label}</span>
                    <span className="tabular-nums text-ink-muted">{count(item.value)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel flush title="Usage">
            {data.agent_usage.length === 0 ? (
              <EmptyReadState resource="usage" description="No model calls in this time range." />
            ) : (
              <Table
                caption="Usage"
                minWidth="min-w-[64rem]"
                head={
                  <>
                    <Th>Job</Th>
                    <Th>Provider</Th>
                    <Th>Model</Th>
                    <Th>Key</Th>
                    <Th align="right">Calls</Th>
                    <Th align="right">Failed</Th>
                    <Th align="right">Tokens in</Th>
                    <Th align="right">Tokens out</Th>
                    <Th align="right">Typical time</Th>
                    <Th align="right">Cost</Th>
                  </>
                }
              >
                {data.agent_usage.map((row) => (
                  <Tr key={`${row.provider}-${row.model}-${row.purpose}-${row.key_source}`}>
                    <Td>{words(row.purpose)}</Td>
                    <Td muted>{row.provider}</Td>
                    <Td muted>{row.model}</Td>
                    <Td muted>{words(row.key_source)}</Td>
                    <Td numeric>{count(row.calls)}</Td>
                    <Td numeric>{count(row.failed)}</Td>
                    <Td numeric>{count(row.input_tokens)}</Td>
                    <Td numeric>{count(row.output_tokens)}</Td>
                    <Td numeric>{millis(row.p50_latency_ms)}</Td>
                    <Td numeric>{row.priced ? usd(row.cost_usd) : "No price"}</Td>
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
