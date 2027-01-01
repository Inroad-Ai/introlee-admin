import { redirect } from "next/navigation";

import { GoalsTable } from "@/app/(admin)/agent-observability/_components/GoalsTable";
import { HealthStats } from "@/app/(admin)/agent-observability/_components/HealthStats";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { EmptyReadState } from "@/components/composed/ReadState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { getAgentGoals, getAgentUser } from "@/app/(admin)/agent-observability/_lib/api";
import { personHref, personTitle } from "@/app/(admin)/agent-observability/_lib/links";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function AgentPersonPage({ params }: { params: Promise<{ userId: string }> }) {
  const [{ userId }, token] = await Promise.all([params, getAdminSessionToken()]);
  if (!token) redirect("/login");
  try {
    const [person, usage] = await Promise.all([
      getAgentGoals(token, userId),
      getAgentUser(token, userId),
    ]);
    return (
      <>
        <PageHeader
          back={{ href: "/agent-observability", label: "People" }}
          title={personTitle(person.user_name, person.user_email)}
          description={person.user_name && person.user_email ? person.user_email : undefined}
        />
        <div className="space-y-6">
          <HealthStats
            usage={{ group_by: "total", rows: usage.totals }}
            label="This person's AI calls"
          />
          <Panel flush title="Goals">
            {person.goals.length === 0 ? (
              <EmptyReadState
                resource="goals"
                title="No agent work for this person yet"
                description="Goals and their threads appear here as soon as an agent works for them."
              />
            ) : (
              <GoalsTable userId={person.user_id} goals={person.goals} />
            )}
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return readError(error, personHref(userId));
  }
}
