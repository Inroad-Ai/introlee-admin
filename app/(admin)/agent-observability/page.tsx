import { redirect } from "next/navigation";

import { HealthStats } from "@/app/(admin)/agent-observability/_components/HealthStats";
import { PeopleTable } from "@/app/(admin)/agent-observability/_components/PeopleTable";
import { SectionTabs } from "@/app/(admin)/agent-observability/_components/SectionTabs";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { FilterBar } from "@/components/composed/FilterBar";
import { EmptyReadState, PanelUnavailable } from "@/components/composed/ReadState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { getAgentPeople, getAgentUsage } from "@/app/(admin)/agent-observability/_lib/api";
import { last30Days } from "@/app/(admin)/agent-observability/_lib/range";
import { getAdminSessionToken } from "@/lib/auth/session";
import { AdminApiError } from "@/lib/api/admin";

const PATH = "/agent-observability";

export default async function AgentPeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ person?: string }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const [people, byKind] = await Promise.all([
      getAgentPeople(token, search.person),
      getAgentUsage(token, "kind", last30Days()).catch((error: unknown) => {
        if (error instanceof AdminApiError && [502, 503, 504].includes(error.status)) return null;
        throw error;
      }),
    ]);
    const filtered = Boolean(search.person?.trim());
    return (
      <>
        <PageHeader
          title="Agent observability"
          description="Each person, their goals, and every thread the agents worked on for them."
        />
        <div className="space-y-6">
          <SectionTabs active={PATH} />
          {byKind ? (
            <HealthStats usage={byKind} label="Last 30 days" />
          ) : (
            <PanelUnavailable service="Agent usage" />
          )}
          <Panel flush title="People">
            <FilterBar pathname={PATH} search={search} labels={{ person: "Person" }}>
              <Field label="Person" className="min-w-56 flex-1">
                <Input
                  dense
                  name="person"
                  autoComplete="off"
                  defaultValue={search.person}
                  placeholder="Email or name"
                />
              </Field>
            </FilterBar>
            {people.items.length === 0 ? (
              <EmptyReadState
                resource="people"
                title={filtered ? "No one matches this search" : "No agent activity yet"}
                description={
                  filtered
                    ? "Try part of their email or name."
                    : "People appear here as soon as an agent works for them."
                }
                resetHref={filtered ? PATH : undefined}
              />
            ) : (
              <PeopleTable people={people.items} />
            )}
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return readError(error, PATH);
  }
}
