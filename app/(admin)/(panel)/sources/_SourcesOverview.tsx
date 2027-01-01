import { count, percent } from "@/app/(admin)/(panel)/_lib/format";
import { BarList, type BarPart } from "@/components/ui/charts/BarList";
import { ChartEmpty } from "@/components/ui/charts/ChartEmpty";
import { ChartLegend } from "@/components/ui/charts/ChartLegend";
import { ShareChart } from "@/components/ui/charts/ShareChart";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";

import type { Sourcing } from "./_types";

const TOP_PROBLEMS = 6;
const NO_RUNS = "No source ran in the last 7 days.";

type Ended = { succeeded: number; partial: number; failed: number };

const outcomes = (row: Ended): BarPart[] => [
  { label: "Succeeded", value: row.succeeded, color: "good" },
  { label: "Partly", value: row.partial, color: "caution" },
  { label: "Failed", value: row.failed, color: "rose" },
];

/** The page's answer at a glance: are the sources running, and if not, why? */
export function SourcesOverview({ data }: { data: Sourcing }) {
  const sources = data.sources_7d ?? [];
  const on = sources.filter((source) => source.state !== "off");
  const idle = on.filter((source) => source.runs === 0).length;
  const ran = sources.filter((source) => source.runs > 0).sort((a, b) => b.runs - a.runs);
  const ended = ran.reduce<Ended>(
    (sum, row) => ({
      succeeded: sum.succeeded + row.succeeded,
      partial: sum.partial + row.partial,
      failed: sum.failed + row.failed,
    }),
    { succeeded: 0, partial: 0, failed: 0 },
  );
  const runs = ran.reduce((sum, row) => sum + row.runs, 0);

  const problems = new Map<string, { text: string; n: number }>();
  for (const reason of ran.flatMap((source) => source.reasons)) {
    const n = (problems.get(reason.code)?.n ?? 0) + reason.n;
    problems.set(reason.code, { text: reason.text, n });
  }
  const common = [...problems].sort(([, a], [, b]) => b.n - a.n);
  const fresh = (data.intakes ?? [])
    .filter((row) => (row.last_day ?? 0) > 0)
    .sort((a, b) => (b.last_day ?? 0) - (a.last_day ?? 0));
  const freshRows = fresh.reduce((sum, row) => sum + (row.last_day ?? 0), 0);

  return (
    <>
      <StatStrip
        label="Data sources at a glance"
        items={[
          {
            label: "Sources on",
            value: `${on.length} of ${sources.length}`,
            hint: !on.length
              ? "Every source is off"
              : idle
                ? `${idle} did not run in 7 days`
                : "All of them ran in 7 days",
          },
          {
            label: "Runs in 7 days",
            value: count(runs),
            hint: `From ${count(ran.length)} ${ran.length === 1 ? "source" : "sources"}`,
          },
          {
            label: "Failed runs",
            value: count(ended.failed),
            hint: runs ? `${percent(ended.failed / runs)} of all runs` : "Nothing ran",
          },
          {
            label: "Records in the last day",
            value: count(freshRows),
            hint: "Added or seen again",
          },
        ]}
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="How runs ended" description="All sources, last 7 days">
          <ShareChart
            items={outcomes(ended).map((part) => ({ ...part, key: part.label }))}
            unit="runs"
            emptyMessage={NO_RUNS}
          />
        </Panel>
        <Panel
          className="xl:col-span-2"
          title="Results by source"
          description="Each bar is that source's own runs, last 7 days"
        >
          {ran.length ? (
            <>
              <div className="mb-5">
                <ChartLegend
                  items={outcomes(ended)
                    .filter((part) => part.value > 0)
                    .map(({ label, color }) => ({ label, color }))}
                />
              </div>
              <BarList
                label="Results by source"
                scale="share"
                unit={["run", "runs"]}
                items={ran.map((row) => ({
                  key: row.key,
                  label: row.label,
                  parts: outcomes(row),
                  detail: outcomes(row)
                    .filter((part) => part.value > 0)
                    .map((part) => `${part.label} ${count(part.value)}`)
                    .join(" · "),
                }))}
              />
            </>
          ) : (
            <ChartEmpty message={NO_RUNS} />
          )}
        </Panel>
      </div>
      {common.length || fresh.length ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel
            title="Most common problems"
            description={
              common.length > TOP_PROBLEMS
                ? `Top ${TOP_PROBLEMS} of ${common.length}. The rest are in the table below.`
                : "Why runs failed or were only partly done, last 7 days"
            }
          >
            {common.length ? (
              <BarList
                label="Most common problems"
                items={common.slice(0, TOP_PROBLEMS).map(([code, { text, n }]) => ({
                  key: code,
                  label: text,
                  parts: [{ label: "Times", value: n, color: "rose" }],
                }))}
              />
            ) : (
              <ChartEmpty compact message="No problems in the last 7 days." />
            )}
          </Panel>
          <Panel title="Data coming in" description="Records added or seen again in the last day">
            {fresh.length ? (
              <BarList
                label="Data coming in"
                items={fresh.map((row) => ({
                  key: row.table,
                  label: row.label,
                  parts: [{ label: "Records", value: row.last_day ?? 0, color: "blue" }],
                }))}
              />
            ) : (
              <ChartEmpty compact message="Nothing came in during the last day." />
            )}
          </Panel>
        </div>
      ) : null}
    </>
  );
}
