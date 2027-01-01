import { redirect } from "next/navigation";

import { ThreadsTable } from "@/app/(admin)/agent-observability/_components/ThreadsTable";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { EmptyReadState } from "@/components/composed/ReadState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { getAgentGoals, getAgentThreads } from "@/app/(admin)/agent-observability/_lib/api";
import {
  NO_GOAL,
  fromSegment,
  goalHref,
  goalTitle,
  personHref,
  personTitle,
} from "@/app/(admin)/agent-observability/_lib/links";
import { getAdminSessionToken } from "@/lib/auth/session";
import { humanize } from "@/lib/format";

export default async function AgentGoalPage({
  params,
}: {
  params: Promise<{ userId: string; goalId: string }>;
}) {
  const [{ userId, goalId: segment }, token] = await Promise.all([params, getAdminSessionToken()]);
  if (!token) redirect("/login");
  const goalId = segment === NO_GOAL ? null : fromSegment(segment);
  try {
    const [person, threads] = await Promise.all([
      getAgentGoals(token, userId),
      getAgentThreads(token, userId, goalId),
    ]);
    const goal = person.goals.find((item) => item.goal_id === goalId);
    const title = goal ? goalTitle(goal) : goalTitle({ goal_id: goalId, title: null });
    const who = personTitle(person.user_name, person.user_email);
    return (
      <>
        <PageHeader
          back={{ href: personHref(userId), label: who }}
          title={title}
          description={
            goalId
              ? [who, goal?.journey ? humanize(goal.journey) : null].filter(Boolean).join(" · ")
              : `${who} · threads that were not started from a goal`
          }
        />
        <Panel flush title="Threads">
          {threads.items.length === 0 ? (
            <EmptyReadState
              resource="threads"
              title="No threads here yet"
              description="Threads appear here as soon as an agent works on this goal."
            />
          ) : (
            <ThreadsTable
              userId={userId}
              threads={threads.items}
              caption={`Threads for ${title}`}
            />
          )}
        </Panel>
      </>
    );
  } catch (error) {
    return readError(error, goalHref(userId, goalId));
  }
}
