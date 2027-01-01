import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import type { AgentPerson } from "@/app/(admin)/agent-observability/_lib/types";
import { formatNumber } from "@/lib/format";

import { FailedCount } from "./Counts";
import { Person } from "./Person";

export function PeopleTable({ people }: { people: AgentPerson[] }) {
  return (
    <Table
      caption="People the agents worked for"
      minWidth="min-w-[44rem]"
      head={
        <>
          <Th>Person</Th>
          <Th align="right">Goals</Th>
          <Th align="right">Threads</Th>
          <Th align="right">Runs</Th>
          <Th align="right">Failed runs</Th>
          <Th>Last active</Th>
        </>
      }
    >
      {people.map((person) => (
        <Tr key={person.user_id} interactive>
          <Td>
            <Person userId={person.user_id} name={person.user_name} email={person.user_email} />
          </Td>
          <Td numeric>{formatNumber(person.goals)}</Td>
          <Td numeric>{formatNumber(person.threads)}</Td>
          <Td numeric>{formatNumber(person.runs)}</Td>
          <Td numeric>
            <FailedCount value={person.failed_runs} />
          </Td>
          <Td muted>
            <Timestamp value={person.last_at} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
