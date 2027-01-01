import { RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import type { AgentThreadSummary } from "@/app/(admin)/agent-observability/_lib/types";
import { featureLabel } from "@/app/(admin)/agent-observability/_lib/labels";
import { threadHref } from "@/app/(admin)/agent-observability/_lib/links";
import { formatNumber } from "@/lib/format";

import { AgentStatus } from "./AgentStatus";
import { FailedCount } from "./Counts";

/** Parent threads in order, each followed by its child threads. A child whose
 * parent is not in the list stands on its own. */
function nest(threads: AgentThreadSummary[]): { thread: AgentThreadSummary; child: boolean }[] {
  const ids = new Set(threads.map((thread) => thread.thread_id));
  const children = new Map<string, AgentThreadSummary[]>();
  const roots: AgentThreadSummary[] = [];
  for (const thread of threads) {
    const parent = thread.parent_thread_id;
    if (parent && parent !== thread.thread_id && ids.has(parent)) {
      children.set(parent, [...(children.get(parent) ?? []), thread]);
    } else {
      roots.push(thread);
    }
  }
  return roots.flatMap((root) => [
    { thread: root, child: false },
    ...(children.get(root.thread_id) ?? []).map((thread) => ({ thread, child: true })),
  ]);
}

export function ThreadsTable({
  userId,
  threads,
  caption,
}: {
  userId: string;
  threads: AgentThreadSummary[];
  caption: string;
}) {
  return (
    <Table
      caption={caption}
      minWidth="min-w-[44rem]"
      head={
        <>
          <Th>Thread</Th>
          <Th>Last status</Th>
          <Th align="right">Turns</Th>
          <Th align="right">Failed turns</Th>
          <Th>Last active</Th>
        </>
      }
    >
      {nest(threads).map(({ thread, child }) => (
        <Tr key={thread.thread_id} interactive>
          <Td>
            <span className={`flex min-w-0 flex-col ${child ? "border-l border-line pl-4" : ""}`}>
              <RowLink href={threadHref(userId, thread.thread_id)}>{thread.title}</RowLink>
              <span className="text-xs text-ink-muted">
                {[
                  child ? "Sub-thread" : null,
                  thread.thread_kind ? featureLabel(thread.thread_kind) : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
          </Td>
          <Td>
            <AgentStatus status={thread.last_status} />
          </Td>
          <Td numeric>{formatNumber(thread.turns)}</Td>
          <Td numeric>
            <FailedCount value={thread.failed_turns} />
          </Td>
          <Td muted>
            <Timestamp value={thread.last_at} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
