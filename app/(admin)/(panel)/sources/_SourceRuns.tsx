import { When } from "@/app/(admin)/(panel)/_components/Values";
import { count, seconds, words } from "@/app/(admin)/(panel)/_lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, Dash, Table, Td, Th, Tr } from "@/components/ui/Table";

import type { Reason, RunReason, Sourcing } from "./_types";

const PROVIDERS: Record<string, string> = {
  first_party: "Company website",
  gdelt: "GDELT news",
};

function ReasonItem({ item }: { item: Reason | RunReason }) {
  const provider = "provider" in item ? item.provider : null;
  const companies = "companies" in item ? item.companies : [];
  return (
    <li>
      <span className="text-ink">
        <span className="font-mono tabular-nums">{count(item.n)}×</span>{" "}
        {provider ? `${PROVIDERS[provider] ?? words(provider)}: ` : null}
        {item.text}
      </span>
      <span className="mt-0.5 block break-words text-xs text-ink-faint">
        {item.code}
        {companies.length ? ` · latest: ${companies.join(", ")}` : null}
      </span>
    </li>
  );
}

/** Each reason in plain words, how often, and the stored code for support.
 * The most common ones show; the rest open on request. */
function Reasons({ items, shown = 3 }: { items: (Reason | RunReason)[]; shown?: number }) {
  if (items.length === 0) return <Dash />;
  const keyOf = (item: Reason | RunReason) =>
    `${"provider" in item ? item.provider : ""}-${item.code}`;
  const more = items.slice(shown);
  return (
    <div className="max-w-xl whitespace-normal py-1">
      <ul className="space-y-2">
        {items.slice(0, shown).map((item) => (
          <ReasonItem key={keyOf(item)} item={item} />
        ))}
      </ul>
      {more.length ? (
        <details className="group mt-2">
          <summary className="inline-flex cursor-pointer list-none text-xs font-sans-semibold text-accent hover:underline [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Show {more.length} more</span>
            <span className="hidden group-open:inline">Show fewer</span>
          </summary>
          <ul className="mt-2 space-y-2">
            {more.map((item) => (
              <ReasonItem key={keyOf(item)} item={item} />
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

/** Zero is shown as a dash, so the figures that matter stand out. */
function Figure({ value }: { value: number }) {
  return value ? count(value) : <Dash />;
}

export function RunsPanel({ data }: { data: Sourcing }) {
  const all = data.runs_7d ?? [];
  const ran = all.filter((row) => row.total > 0).sort((a, b) => b.total - a.total);
  const idle = all.filter((row) => row.total === 0).map((row) => row.label);
  return (
    <Panel
      flush
      title="Work in the last 7 days"
      description="Jobs that use these sources, such as searches people start"
    >
      {ran.length ? (
        <Table
          caption="Work in the last 7 days"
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
              <Th>Why it failed</Th>
            </>
          }
        >
          {ran.map((row) => (
            <Tr key={row.table}>
              <Td>{row.label}</Td>
              <Td numeric>{count(row.total)}</Td>
              <Td numeric>
                <Figure value={row.succeeded} />
              </Td>
              <Td numeric>
                <Figure value={row.failed} />
              </Td>
              <Td numeric>
                <Figure value={row.active} />
              </Td>
              <Td numeric>{seconds(row.p50_seconds)}</Td>
              <Td>
                <When at={row.last_success} />
              </Td>
              <Td>
                {/* A run's own code only says every source failed: show the sources. */}
                <Reasons items={row.reasons?.length ? row.reasons : (row.errors ?? [])} />
              </Td>
            </Tr>
          ))}
        </Table>
      ) : (
        <EmptyState className="px-5 pb-5">No work ran in the last 7 days.</EmptyState>
      )}
      {ran.length && idle.length ? (
        <p className="border-t border-line px-5 py-4 text-xs text-ink-faint">
          Did not run: {idle.join(", ")}.
        </p>
      ) : null}
    </Panel>
  );
}

type Source = NonNullable<Sourcing["sources_7d"]>[number];

const STATES = {
  on: { status: "active", label: "On" },
  off: { status: "off", label: "Off" },
  not_scheduled: { status: "paused", label: "On, not running" },
};

/** On, or switched off but still with runs to show from this week. */
const inUse = (source: Source) => source.state !== "off" || source.runs > 0;

function LastRun({ source }: { source: Source }) {
  if (!source.last_status) return <span className="text-ink-faint">No run recorded</span>;
  const counts = Object.entries(source.last_counts);
  const found = counts.filter(([, n]) => n > 0).map(([key, n]) => `${count(n)} ${key}`);
  return (
    <div className="max-w-56">
      <StatusBadge status={source.last_status} />
      <p className="text-ink-faint">
        <When at={source.last_started_at} />
      </p>
      {counts.length ? (
        <p className="text-xs text-ink-faint">{found.length ? found.join(", ") : "Nothing new"}</p>
      ) : null}
    </div>
  );
}

export function EverySourcePanel({ data }: { data: Sourcing }) {
  const sources = (data.sources_7d ?? []).filter(inUse);
  return (
    <Panel
      flush
      title="Sources in use"
      description={
        sources.some((source) => source.state === "not_scheduled")
          ? "Runs are from the last 7 days. On, not running: switched on, but the running worker does not include it."
          : "Runs are from the last 7 days"
      }
    >
      {sources.length ? (
        <Table
          caption="Sources in use"
          minWidth="min-w-[60rem]"
          head={
            <>
              <Th>Source</Th>
              <Th>State</Th>
              <Th>Last run</Th>
              <Th align="right">Runs</Th>
              <Th align="right">Failed</Th>
              <Th>Last success</Th>
              <Th>What went wrong</Th>
            </>
          }
        >
          {sources.map((source) => (
            <Tr key={source.key}>
              <Td>
                <CellStack title={source.label} detail={`${source.group} · ${source.schedule}`} />
              </Td>
              <Td>
                <StatusBadge {...STATES[source.state]} />
              </Td>
              <Td>
                <LastRun source={source} />
              </Td>
              <Td numeric>
                <Figure value={source.runs} />
              </Td>
              <Td numeric>
                <Figure value={source.failed} />
              </Td>
              <Td>
                <When at={source.last_success_at} />
              </Td>
              <Td>
                <Reasons items={source.reasons} shown={1} />
              </Td>
            </Tr>
          ))}
        </Table>
      ) : (
        <EmptyState className="px-5 pb-5">
          {data.sources_7d
            ? "Every source is off."
            : "The sourcing service did not send its source list. Restart it to load the new version."}
        </EmptyState>
      )}
    </Panel>
  );
}

/** Folded away: a long list that only matters when someone looks for a source. */
export function OffSourcesPanel({ data }: { data: Sourcing }) {
  const off = (data.sources_7d ?? []).filter((source) => !inUse(source));
  if (off.length === 0) return null;
  const groups = [...new Set(off.map((source) => source.group))];
  return (
    <Panel title="Sources that are off" description={`${off.length} sources are switched off`}>
      <details className="group">
        <summary className="inline-flex cursor-pointer list-none text-sm font-sans-semibold text-accent hover:underline [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Show them</span>
          <span className="hidden group-open:inline">Hide them</span>
        </summary>
        <div className="mt-5 gap-x-8 sm:columns-2 xl:columns-3">
          {groups.map((group) => (
            <section key={group} className="mb-6">
              <h3 className="break-after-avoid text-sm font-sans-semibold text-ink">{group}</h3>
              <ul className="mt-2 divide-y divide-line text-sm">
                {off
                  .filter((source) => source.group === group)
                  .map((source) => (
                    <li
                      key={source.key}
                      className="flex break-inside-avoid justify-between gap-4 py-2"
                    >
                      <span className="min-w-0 text-ink-muted">{source.label}</span>
                      <span className="shrink-0 text-xs text-ink-faint">{source.schedule}</span>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </details>
    </Panel>
  );
}
