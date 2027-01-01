import Link from "next/link";
import { redirect } from "next/navigation";

import { ThreadsTable } from "@/app/(admin)/agent-observability/_components/ThreadsTable";
import { TurnCard } from "@/app/(admin)/agent-observability/_components/TurnCard";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { EmptyReadState } from "@/components/composed/ReadState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { getAgentThread } from "@/app/(admin)/agent-observability/_lib/api";
import { featureLabel } from "@/app/(admin)/agent-observability/_lib/labels";
import {
  fromSegment,
  goalHref,
  goalTitle,
  personTitle,
  threadHref,
} from "@/app/(admin)/agent-observability/_lib/links";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function AgentThreadPage({
  params,
}: {
  params: Promise<{ userId: string; threadId: string }>;
}) {
  const [{ userId, threadId: segment }, token] = await Promise.all([
    params,
    getAdminSessionToken(),
  ]);
  if (!token) redirect("/login");
  const threadId = fromSegment(segment);
  try {
    const detail = await getAgentThread(token, userId, threadId);
    const { thread, parent, children, turns } = detail;
    const goal = goalTitle({ goal_id: thread.goal_id, title: thread.goal_title });
    const who = personTitle(detail.user_name, detail.user_email);
    return (
      <>
        <PageHeader
          back={{ href: goalHref(userId, thread.goal_id), label: goal }}
          title={thread.title}
          description={[who, thread.thread_kind ? featureLabel(thread.thread_kind) : null]
            .filter(Boolean)
            .join(" · ")}
        />
        <div className="space-y-6">
          {parent ? (
            <p className="text-sm text-ink-muted">
              Sub-thread of{" "}
              <Link
                href={threadHref(userId, parent.thread_id)}
                className="font-sans-semibold text-signal-teal hover:underline"
              >
                {parent.title}
              </Link>
            </p>
          ) : null}
          <section aria-label="Turns" className="space-y-4">
            {turns.length === 0 ? (
              <EmptyReadState
                resource="turns"
                title="No turns recorded"
                description="Turns appear here as soon as an agent answers in this thread."
              />
            ) : (
              turns.map((turn, index) => <TurnCard key={turn.key} turn={turn} index={index} />)
            )}
          </section>
          {children.length > 0 ? (
            <Panel flush title="Sub-threads">
              <ThreadsTable
                userId={userId}
                threads={children}
                caption={`Sub-threads of ${thread.title}`}
              />
            </Panel>
          ) : null}
        </div>
      </>
    );
  } catch (error) {
    return readError(error, threadHref(userId, threadId));
  }
}
