import { When } from "@/app/(admin)/(panel)/_components/Values";
import { count, words } from "@/app/(admin)/(panel)/_lib/format";
import { Badge } from "@/components/ui/Badge";
import { Panel } from "@/components/ui/Panel";

import { EverySourcePanel, OffSourcesPanel, RunsPanel } from "./_SourceRuns";
import { SourcesOverview } from "./_SourcesOverview";
import { StoredData } from "./_StoredData";
import type { Sourcing } from "./_types";

export function SourcingSections({
  data,
  section,
}: {
  data: Sourcing;
  section: "sources" | "configuration";
}) {
  if (section === "sources") {
    return (
      <>
        {data.sources_7d ? <SourcesOverview data={data} /> : null}
        <EverySourcePanel data={data} />
        <RunsPanel data={data} />
        <StoredData data={data} />
        <OffSourcesPanel data={data} />
      </>
    );
  }
  const investors = data.investors;
  return (
    <Panel title="Investors and source switches">
      <p className="text-sm">
        {investors ? (
          <>
            {count(investors.investors)} investors, {count(investors.not_ok)} with problems. Newest:{" "}
            <When at={investors.last_at} />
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
  );
}
