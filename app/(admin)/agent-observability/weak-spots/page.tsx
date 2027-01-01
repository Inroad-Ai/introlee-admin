import { redirect } from "next/navigation";

import { SectionTabs } from "@/app/(admin)/agent-observability/_components/SectionTabs";
import { WeakSpots } from "@/app/(admin)/agent-observability/_components/WeakSpots";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { FilterBar } from "@/components/composed/FilterBar";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { getAgentUsage } from "@/app/(admin)/agent-observability/_lib/api";
import { featureLabel } from "@/app/(admin)/agent-observability/_lib/labels";
import { last30Days } from "@/app/(admin)/agent-observability/_lib/range";
import { getAdminSessionToken } from "@/lib/auth/session";
import { humanize } from "@/lib/format";

const PATH = "/agent-observability/weak-spots";

export default async function AgentWeakSpotsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  const defaults = last30Days();
  const range = { from: search.from || defaults.from, to: search.to || defaults.to };
  try {
    const [byAgent, byKind] = await Promise.all([
      getAgentUsage(token, "agent", range),
      getAgentUsage(token, "kind", range),
    ]);
    return (
      <>
        <PageHeader
          title="Weak spots"
          description="Agents and features that fail most or run slowest, worst first."
        />
        <div className="space-y-6">
          <SectionTabs active={PATH} />
          <FilterBar pathname={PATH} search={search} labels={{ from: "From", to: "To" }}>
            <Field label="From (UTC)" className="w-40">
              <Input dense name="from" type="date" defaultValue={range.from} />
            </Field>
            <Field label="To (UTC)" className="w-40">
              <Input dense name="to" type="date" defaultValue={range.to} />
            </Field>
          </FilterBar>
          <Panel flush title="By agent">
            <WeakSpots
              usage={byAgent}
              title="Agent"
              label={(key) => (key ? humanize(key) : "Not set")}
            />
          </Panel>
          <Panel flush title="By feature">
            <WeakSpots usage={byKind} title="Feature" label={featureLabel} />
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return readError(error, PATH);
  }
}
