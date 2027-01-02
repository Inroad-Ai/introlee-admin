import { Facts } from "@/app/(admin)/(panel)/_components/Values";
import type { Schemas } from "@/app/(admin)/(panel)/_lib/api";
import { count } from "@/app/(admin)/(panel)/_lib/format";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { SegmentedLinks } from "@/components/ui/SegmentedLinks";
import { Dash, Table, Td, Th, Tr } from "@/components/ui/Table";

type Item = Schemas["RunResultItem"];
type Fact = Schemas["RunFact"];

const isWeb = (value: string) => /^https?:\/\//i.test(value);

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** A page outside the panel. Anything that is not a web address stays text. */
function Out({ url, children }: { url: string; children?: string }) {
  if (!isWeb(url)) return <span>{children ?? url}</span>;
  return (
    <a
      className="break-words text-signal-teal hover:underline"
      href={url}
      target="_blank"
      rel="noreferrer noopener"
    >
      {children ?? host(url)}
    </a>
  );
}

function FactValues({ values }: { values: string[] }) {
  if (values.length === 1) return isWeb(values[0]) ? <Out url={values[0]} /> : <>{values[0]}</>;
  if (values.every((value) => value.length <= 40 && !isWeb(value))) return <>{values.join(", ")}</>;
  return (
    <ul className="list-disc space-y-0.5 pl-4">
      {values.map((value, index) => (
        <li key={index}>{isWeb(value) ? <Out url={value} /> : value}</li>
      ))}
    </ul>
  );
}

export function RunInput({ facts, note }: { facts: Fact[]; note: string | null }) {
  return (
    <Panel id="input" title="Input" description={note ?? "What this run was asked to do."}>
      {facts.length === 0 ? (
        <EmptyState>No input is recorded for this kind of run.</EmptyState>
      ) : (
        <Facts
          rows={facts.map((fact) => [
            fact.label,
            <FactValues key={fact.label} values={fact.values} />,
          ])}
        />
      )}
    </Panel>
  );
}

function Origin({ item }: { item: Item }) {
  if (item.sources.length === 0 && item.found_by.length === 0) return <Dash />;
  return (
    <div className="space-y-2">
      {item.found_by.length > 0 ? (
        <p className="text-xs text-ink-muted">{item.found_by.join(" · ")}</p>
      ) : null}
      {item.sources.length > 0 ? (
        <ul className="space-y-1.5">
          {item.sources.map((source, index) => (
            <li key={index}>
              <Out url={source.url} />
              {source.date ? (
                <span className="text-xs text-ink-faint"> · {source.date}</span>
              ) : null}
              {source.quote ? (
                <q className="mt-0.5 line-clamp-3 block text-xs text-ink-faint">{source.quote}</q>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ResultRow({ item, position }: { item: Item; position: number }) {
  return (
    <Tr>
      <Td numeric muted className="!align-top">
        {position}
      </Td>
      <Td className="w-[38%] !align-top">
        <p className="font-sans-semibold">
          {item.url ? <Out url={item.url}>{item.title}</Out> : item.title}
          {item.score !== null ? (
            <span className="ml-2">
              <Badge tone="violet">Fit {item.score}</Badge>
            </span>
          ) : null}
        </p>
        {item.summary ? (
          <p className="mt-1 whitespace-pre-line text-ink-muted">{item.summary}</p>
        ) : null}
        {item.reason ? (
          <p className="mt-1.5">
            <span className="text-ink-faint">Why: </span>
            {item.reason}
          </p>
        ) : null}
      </Td>
      <Td className="w-[26%] !align-top">
        {item.facts.length === 0 ? (
          <Dash />
        ) : (
          <dl className="space-y-1">
            {item.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="inline text-ink-faint">{fact.label}: </dt>
                <dd className="inline">
                  {fact.values.length === 1 && isWeb(fact.values[0]) ? (
                    <Out url={fact.values[0]} />
                  ) : (
                    fact.values.join(", ")
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Td>
      <Td className="w-[32%] !align-top">
        <Origin item={item} />
      </Td>
    </Tr>
  );
}

const NOTHING: Record<string, string> = {
  pending: "This run has not started yet.",
  running: "This run is still working. Refresh to see what it finds.",
  failed: "This run failed before it saved a result.",
};

function CountLine({ label, facts }: { label: string; facts: Fact[] }) {
  if (facts.length === 0) return null;
  return (
    <p className="text-sm text-ink-muted">
      <span className="text-ink-faint">{label}: </span>
      {facts.map((fact) => `${fact.label} ${fact.values.join(", ")}`).join(" · ")}
    </p>
  );
}

/** What the run gave back, one list at a time. `show` is the list in the URL. */
export function RunOutput({
  output,
  run,
  path,
  show,
}: {
  output: Schemas["RunOutput"];
  run: Schemas["RunListItem"];
  path: string;
  show: string | undefined;
}) {
  const { groups, totals, removed, notes } = output;
  const open = groups.find((group) => group.key === show) ?? groups[0];
  const stopped = run.error_code === "stopped";
  const saved = groups.some((group) => group.total > 0);
  const nothing = stopped
    ? "The person stopped this run before it saved a result."
    : (NOTHING[run.status] ?? "This run finished without saving a result.");
  return (
    <Panel
      flush
      id="output"
      title="Output"
      description={
        saved
          ? groups.map((group) => `${count(group.total)} ${group.label.toLowerCase()}`).join(" · ")
          : nothing
      }
    >
      <div className="space-y-3 px-5 pb-5 empty:hidden">
        {stopped && saved ? (
          <Notice tone="neutral" boxed>
            The person stopped this run, so the list may be short.
          </Notice>
        ) : null}
        {groups.length > 1 && saved ? (
          <SegmentedLinks
            label="Results"
            items={groups.map((group) => ({
              href: `${path}?show=${encodeURIComponent(group.key)}`,
              label: `${group.label} (${count(group.total)})`,
              active: group.key === open.key,
            }))}
          />
        ) : null}
        <CountLine label="Work done" facts={totals} />
        <CountLine label="Left out" facts={removed} />
        {notes.map((note) => (
          <Notice key={note} tone="neutral" boxed>
            {note}
          </Notice>
        ))}
      </div>
      {!saved || !open ? null : open.items.length === 0 ? (
        <EmptyState className="px-5 pb-5">None found.</EmptyState>
      ) : (
        <>
          <Table
            caption={open.label}
            minWidth="min-w-[60rem]"
            head={
              <>
                <Th align="right">#</Th>
                <Th>Result</Th>
                <Th>Details</Th>
                <Th>Where it came from</Th>
              </>
            }
          >
            {open.items.map((item, index) => (
              <ResultRow key={index} item={item} position={index + 1} />
            ))}
          </Table>
          {open.total > open.items.length ? (
            <p className="px-5 py-3 text-sm text-ink-muted">
              Showing the first {count(open.items.length)} of {count(open.total)}.
            </p>
          ) : null}
        </>
      )}
    </Panel>
  );
}
