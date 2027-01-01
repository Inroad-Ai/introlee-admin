import { notFound, redirect } from "next/navigation";

import { CaseOpen, CaseResult } from "@/app/(admin)/agent-observability/_components/EvalCasesTable";
import { PassRate } from "@/app/(admin)/agent-observability/_components/PassRate";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { getEvalComparison } from "@/app/(admin)/agent-observability/_lib/api";
import {
  CHANGES,
  CHANGE_HELP,
  CHANGE_LABEL,
  EVALS,
  evalKindLabel,
  evalRunHref,
  evalRunName,
  UUID,
} from "@/app/(admin)/agent-observability/_lib/evals";
import type { AgentEvalCaseChange } from "@/app/(admin)/agent-observability/_lib/types";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatNumber, humanize } from "@/lib/format";

function ChangeTable({ rows }: { rows: AgentEvalCaseChange[] }) {
  return (
    <Table
      caption="Cases"
      minWidth="min-w-[52rem]"
      head={
        <>
          <Th>Case</Th>
          <Th>First run</Th>
          <Th>Second run</Th>
          <Th>Why it failed now</Th>
          <Th>Agent work</Th>
        </>
      }
    >
      {rows.map((row) => (
        <Tr key={row.case}>
          <Td>
            <span className="font-sans-semibold text-ink">{humanize(row.case)}</span>
          </Td>
          <Td>
            <CaseResult item={row.base} />
          </Td>
          <Td>
            <CaseResult item={row.target} />
          </Td>
          <Td muted className="max-w-sm">
            {row.target && !row.target.passed ? row.target.reason || "No reason recorded" : ""}
          </Td>
          <Td>
            <CaseOpen item={row.target ?? row.base} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}

export default async function AgentEvalComparePage({
  searchParams,
}: {
  searchParams: Promise<{ base?: string; target?: string }>;
}) {
  const { base = "", target = "" } = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  if (!UUID.test(base) || !UUID.test(target)) notFound();
  try {
    const result = await getEvalComparison(token, base, target);
    return (
      <>
        <PageHeader
          back={{ href: evalRunHref(target), label: "Back to the run" }}
          title={`Compare ${evalKindLabel(result.target.kind)} runs`}
          description={`${evalRunName(result.base)} against ${evalRunName(result.target)}`}
        />
        <div className="space-y-6">
          <StatStrip
            label="Both runs"
            columns={2}
            items={[
              {
                label: `First run, ${evalRunName(result.base)}`,
                value: (
                  <PassRate
                    rate={result.base.pass_rate}
                    passed={result.base.passed}
                    cases={result.base.cases}
                  />
                ),
                href: evalRunHref(result.base.id),
              },
              {
                label: `Second run, ${evalRunName(result.target)}`,
                value: (
                  <PassRate
                    rate={result.target.pass_rate}
                    passed={result.target.passed}
                    cases={result.target.cases}
                  />
                ),
                href: evalRunHref(result.target.id),
              },
            ]}
          />
          <StatStrip
            label="Cases by change"
            items={[
              { label: "Worse", value: formatNumber(result.worse) },
              { label: "Better", value: formatNumber(result.better) },
              { label: "Same", value: formatNumber(result.same) },
              { label: "New or missing", value: formatNumber(result.new + result.missing) },
            ]}
          />
          {CHANGES.map((change) => {
            const rows = result.cases.filter((row) => row.change === change);
            if (rows.length === 0) return null;
            return (
              <Panel
                key={change}
                flush
                title={`${CHANGE_LABEL[change]} (${formatNumber(rows.length)})`}
                description={CHANGE_HELP[change]}
              >
                <ChangeTable rows={rows} />
              </Panel>
            );
          })}
        </div>
      </>
    );
  } catch (error) {
    return readError(error, EVALS);
  }
}
