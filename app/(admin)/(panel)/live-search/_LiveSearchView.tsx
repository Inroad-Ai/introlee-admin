import { When } from "@/app/(admin)/(panel)/_components/Values";
import { count, percent, words } from "@/app/(admin)/(panel)/_lib/format";
import type { Sourcing } from "@/app/(admin)/(panel)/sources/_types";
import { Badge } from "@/components/ui/Badge";
import { Swatch } from "@/components/ui/charts/ChartLegend";
import { ShareChart } from "@/components/ui/charts/ShareChart";
import { TimeChart } from "@/components/ui/charts/TimeChart";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { Dash, Table, Td, Th, Tr } from "@/components/ui/Table";

import { colorOf, providerState, usageIn, type Provider, type Range } from "./_usage";

export function LiveSearchView({ data, range }: { data: Sourcing; range: Range }) {
  const providers = data.web_providers ?? [];
  const { points, totals, hasHistory } = usageIn(data, range);
  const used = providers.filter((row) => totals[row.name]);
  const total = used.reduce((sum, row) => sum + totals[row.name], 0);
  const today = providers.reduce((sum, row) => sum + row.answered_today, 0);
  const top = [...used].sort((a, b) => totals[b.name] - totals[a.name])[0];
  const ready = providers.filter((row) => providerState(row).label === "Ready").length;
  const noKey = providers.filter((row) => row.keys === 0).length;
  const period = hasHistory ? `the last ${range} days` : "today";
  const nothing = `No provider was used in ${period}.`.replace("in today", "today");

  return (
    <>
      <StatStrip
        label="Live search at a glance"
        items={[
          {
            label: "Answered today",
            value: count(today),
            hint: "Searches and page reads, UTC day",
          },
          {
            label: hasHistory ? `Answered in ${range} days` : "Answered so far",
            value: count(total),
            hint: hasHistory ? "Today included" : "Daily history is not available yet",
          },
          {
            label: "Most used",
            value: top ? words(top.name) : "-",
            hint: top
              ? `${count(totals[top.name])} of ${count(total)} answers`
              : "Nothing used yet",
          },
          {
            label: "Ready to use",
            value: `${ready} of ${providers.length}`,
            hint: noKey ? `${noKey} without a key` : "Every provider has a key",
          },
        ]}
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          title="Share of use"
          description={`Who answered in ${period}`.replace("in today", "today")}
        >
          <ShareChart
            items={used.map((row) => ({
              key: row.name,
              label: words(row.name),
              value: totals[row.name],
              color: colorOf(row.name),
            }))}
            unit="answers"
            emptyMessage={nothing}
          />
        </Panel>
        <Panel
          className="xl:col-span-2"
          title="Use by day"
          description={
            used.length === 1
              ? `Searches and page reads answered by ${words(used[0].name)}`
              : "Searches and page reads answered by each provider"
          }
        >
          <TimeChart
            kind="stacked"
            points={points}
            series={used.map((row) => ({
              key: row.name,
              label: words(row.name),
              color: colorOf(row.name),
            }))}
            emptyMessage={nothing}
          />
        </Panel>
      </div>
      <Panel
        flush
        title="Providers"
        description="A call goes to the first ready provider in the order, then to the next one if it fails."
      >
        {providers.length ? (
          <ProviderTable data={data} providers={providers} totals={totals} total={total} />
        ) : (
          <EmptyState className="px-5 pb-5">No providers are set up.</EmptyState>
        )}
      </Panel>
      {data.quotas?.length ? <Quotas rows={data.quotas} /> : null}
    </>
  );
}

function ProviderTable({
  data,
  providers,
  totals,
  total,
}: {
  data: Sourcing;
  providers: Provider[];
  totals: Record<string, number>;
  total: number;
}) {
  const place = (order: string[] | undefined, name: string) => {
    const index = order?.indexOf(name) ?? -1;
    return index < 0 ? <Dash /> : index + 1;
  };
  const rows = [...providers].sort((a, b) => (totals[b.name] ?? 0) - (totals[a.name] ?? 0));
  return (
    <Table
      caption="Providers"
      minWidth="min-w-[52rem]"
      head={
        <>
          <Th>Provider</Th>
          <Th>Status</Th>
          <Th align="right">Search order</Th>
          <Th align="right">Read order</Th>
          <Th align="right">Keys</Th>
          <Th>Key problems</Th>
          <Th align="right">Answered</Th>
          <Th align="right">Share</Th>
        </>
      }
    >
      {rows.map((row) => {
        const state = providerState(row);
        const answered = totals[row.name];
        const problems = [
          row.keys_out_of_credits && `${row.keys_out_of_credits} out of credits`,
          row.keys_refused && `${row.keys_refused} refused`,
        ].filter(Boolean);
        return (
          <Tr key={row.name}>
            <Td>
              <span className="inline-flex items-center gap-2.5 font-sans-medium">
                <Swatch color={colorOf(row.name)} />
                {words(row.name)}
              </span>
            </Td>
            <Td>
              <Badge tone={state.tone} dot>
                {state.label}
              </Badge>
            </Td>
            <Td numeric>{place(data.web_search_order, row.name)}</Td>
            <Td numeric>{place(data.web_read_order, row.name)}</Td>
            <Td numeric>{row.keys || <Dash />}</Td>
            <Td muted>{problems.length ? problems.join(", ") : <Dash />}</Td>
            <Td numeric>{answered ? count(answered) : <Dash />}</Td>
            <Td numeric>
              {answered ? percent(answered / total, answered === total ? 0 : 1) : <Dash />}
            </Td>
          </Tr>
        );
      })}
    </Table>
  );
}

function Quotas({ rows }: { rows: NonNullable<Sourcing["quotas"]> }) {
  return (
    <Panel
      flush
      title="Quotas"
      description="Units used in each period. This is not the credit left."
    >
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
        {rows.map((row) => (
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
    </Panel>
  );
}
