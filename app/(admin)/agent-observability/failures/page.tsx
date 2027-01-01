import { redirect } from "next/navigation";

import { FailedCallsTable } from "@/app/(admin)/agent-observability/_components/FailedCallsTable";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { SectionTabs } from "@/app/(admin)/agent-observability/_components/SectionTabs";
import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { getAgentFailures } from "@/app/(admin)/agent-observability/_lib/api";
import { whyLabel } from "@/app/(admin)/agent-observability/_lib/labels";
import { getAdminSessionToken } from "@/lib/auth/session";

type FailureSearch = {
  cursor?: string;
  status?: string;
  from?: string;
  to?: string;
};

const STATUSES = [
  "error",
  "rate_limited",
  "key_rejected",
  "invalid_output",
  "not_configured",
  "budget_exceeded",
];

export default async function AgentFailuresPage({
  searchParams,
}: {
  searchParams: Promise<FailureSearch>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const page = await getAgentFailures(token, search);
    const filtered = Boolean(search.status || search.from || search.to);
    return (
      <>
        <PageHeader
          title="Failed AI calls"
          description="AI calls that did not give a usable answer, newest first."
        />
        <div className="space-y-6">
          <SectionTabs active="/agent-observability/failures" />
          <Panel flush title="Failed calls">
            <FilterBar
              pathname="/agent-observability/failures"
              search={search}
              labels={{ status: "Why", from: "From", to: "To" }}
            >
              <Field label="Why" className="w-48">
                <Select dense name="status" defaultValue={search.status || ""}>
                  <option value="">Any reason</option>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {whyLabel(status)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="From (UTC)" className="w-44">
                <Input dense name="from" type="date" defaultValue={search.from} />
              </Field>
              <Field label="To (UTC)" className="w-44">
                <Input dense name="to" type="date" defaultValue={search.to} />
              </Field>
            </FilterBar>
            {page.items.length === 0 ? (
              <EmptyReadState
                resource="failed calls"
                title={filtered ? "No failed calls match these filters" : "No failed AI calls"}
                description={
                  filtered
                    ? "Try another reason or a wider date range."
                    : "Every recorded AI call succeeded."
                }
                resetHref={filtered ? "/agent-observability/failures" : undefined}
              />
            ) : (
              <FailedCallsTable calls={page.items} />
            )}
            <CursorPager
              pathname="/agent-observability/failures"
              search={search}
              nextCursor={page.next_cursor}
              count={page.items.length}
            />
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return readError(error, "/agent-observability/failures");
  }
}
