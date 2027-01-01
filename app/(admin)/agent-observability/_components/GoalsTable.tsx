import { RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import type { AgentGoalSummary } from "@/app/(admin)/agent-observability/_lib/types";
import { goalHref, goalTitle } from "@/app/(admin)/agent-observability/_lib/links";
import { formatNumber, humanize } from "@/lib/format";

import { FailedCount } from "./Counts";

export function GoalsTable({ userId, goals }: { userId: string; goals: AgentGoalSummary[] }) {
  return (
    <Table
      caption="This person's goals"
      minWidth="min-w-[40rem]"
      head={
        <>
          <Th>Goal</Th>
          <Th align="right">Threads</Th>
          <Th align="right">Turns</Th>
          <Th align="right">Failed turns</Th>
          <Th>Last active</Th>
        </>
      }
    >
      {goals.map((goal) => (
        <Tr key={goal.goal_id ?? "none"} interactive>
          <Td>
            <span className="flex min-w-0 flex-col">
              <RowLink href={goalHref(userId, goal.goal_id)}>{goalTitle(goal)}</RowLink>
              {goal.journey ? (
                <span className="text-xs text-ink-muted">{humanize(goal.journey)}</span>
              ) : null}
            </span>
          </Td>
          <Td numeric>{formatNumber(goal.threads)}</Td>
          <Td numeric>{formatNumber(goal.turns)}</Td>
          <Td numeric>
            <FailedCount value={goal.failed_turns} />
          </Td>
          <Td muted>
            <Timestamp value={goal.last_at} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
