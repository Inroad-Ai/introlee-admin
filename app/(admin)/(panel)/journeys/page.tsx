import Link from "next/link";

import { DaysTabs } from "@/app/(admin)/(panel)/_components/DaysTabs";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, seconds, words } from "@/app/(admin)/(panel)/_lib/format";
import { days } from "@/app/(admin)/(panel)/_lib/reasons";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { Table, Td, Th, Tr } from "@/components/ui/Table";

const PATH = "/journeys";

function metricValue(metric: { value: number | null; unit: string }) {
  if (metric.value === null) return "Not enough data";
  if (metric.unit === "percent") return `${metric.value.toFixed(1)}%`;
  if (metric.unit === "seconds")
    return metric.value < 1 ? `${metric.value.toFixed(1)} s` : seconds(metric.value);
  return count(metric.value);
}

export default async function JourneysPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string; journey?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  const range = days(search.days);
  try {
    const data = await panelGet(token, "/admin/panel/overview", {
      query: { days: range, journey: search.journey },
    });
    const maxDay = Math.max(
      1,
      ...data.timeseries.map((d) => d.signups + d.runs_completed + d.runs_failed + d.sent),
    );
    return (
      <>
        <PageHeader
          title="Journeys"
          description="Does each journey get people to a result?"
          actions={<DaysTabs pathname={PATH} search={search} value={range} />}
        />
        <div className="space-y-6">
          <StatStrip
            label="Totals"
            columns={3}
            items={data.totals.map((item) => ({
              label: item.label,
              value: count(item.value),
              href: item.href ?? undefined,
            }))}
          />
          <Panel
            title="Health metrics"
            description="Each figure says how it is counted. A cohort too young to judge shows no value."
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.metrics.map((metric) => (
                <div key={metric.key} className="border-b border-line py-3 last:border-0">
                  <p className="text-xs text-ink-faint">{metric.label}</p>
                  <p className="mt-1 text-2xl font-sans-semibold tabular-nums text-ink">
                    {metricValue(metric)}
                  </p>
                  {metric.numerator !== null && metric.denominator !== null ? (
                    <p className="text-xs text-ink-muted">
                      {count(metric.numerator)} of {count(metric.denominator)}
                    </p>
                  ) : null}
                  <p className="mt-2 text-xs text-ink-muted">{metric.definition}</p>
                  {metric.note ? <p className="mt-1 text-xs text-warning">{metric.note}</p> : null}
                </div>
              ))}
            </div>
          </Panel>
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel
              title="Funnel"
              description={`People in the last ${range} days who reached each step.`}
            >
              <ol className="space-y-2">
                {data.funnel.map((step, index) => {
                  const first = data.funnel[0]?.value || 1;
                  return (
                    <li key={step.key}>
                      <div className="flex justify-between text-sm">
                        <span>
                          {index + 1}. {step.label}
                        </span>
                        <span className="tabular-nums text-ink-muted">{count(step.value)}</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-ink/5">
                        <div
                          className="h-2 rounded-full bg-signal-teal"
                          style={{
                            width: `${Math.min(100, Math.round((step.value / first) * 100))}%`,
                          }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Panel>
            <Panel flush title="Goals by journey">
              <Table
                caption="Goals by journey"
                head={
                  <>
                    <Th>Journey</Th>
                    <Th align="right">Active</Th>
                    <Th align="right">Paused</Th>
                    <Th align="right">Done</Th>
                  </>
                }
              >
                {data.goals_by_journey.map((row) => (
                  <Tr key={row.journey}>
                    <Td>
                      <Link
                        className="text-signal-teal hover:underline"
                        href={`${PATH}?days=${range}&journey=${row.journey}`}
                      >
                        {words(row.journey)}
                      </Link>
                    </Td>
                    <Td numeric>{count(row.active)}</Td>
                    <Td numeric>{count(row.paused)}</Td>
                    <Td numeric>{count(row.done)}</Td>
                  </Tr>
                ))}
              </Table>
            </Panel>
          </div>
          <Panel
            title="Day by day"
            description="Sign-ups, finished runs, failed runs and messages sent each day (UTC)."
          >
            <div className="flex h-40 items-end gap-1" role="img" aria-label="Daily activity">
              {data.timeseries.map((day) => {
                const total = day.signups + day.runs_completed + day.runs_failed + day.sent;
                return (
                  <div
                    key={day.day}
                    className="flex-1 rounded-t bg-signal-teal/60"
                    style={{ height: `${Math.max(2, (total / maxDay) * 100)}%` }}
                    title={`${day.day}: ${day.signups} sign-ups, ${day.runs_completed} runs done, ${day.runs_failed} failed, ${day.sent} sent`}
                  />
                );
              })}
            </div>
          </Panel>
          {search.journey ? (
            <p className="text-sm text-ink-muted">
              Showing {words(search.journey)} only.{" "}
              <Link className="underline" href={`${PATH}?days=${range}`}>
                Show all journeys
              </Link>
            </p>
          ) : null}
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
