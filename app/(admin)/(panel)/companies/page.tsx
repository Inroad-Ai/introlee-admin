import { PeerNotice } from "@/app/(admin)/(panel)/_components/Peer";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { Yes } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count } from "@/app/(admin)/(panel)/_lib/format";
import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { CellStack, RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";

const PATH = "/companies";

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  try {
    const data = await panelGet(token, "/admin/panel/companies", {
      query: { q: search.q, cursor: search.cursor },
    });
    const filtered = Boolean(search.q?.trim());
    return (
      <>
        <PageHeader
          title="Companies"
          description="Companies Introlee knows about and who they affect."
        />
        <div className="space-y-6">
          <PeerNotice peers={[data.peer]} />
          <Panel flush title="Companies">
            <FilterBar pathname={PATH} search={search} labels={{ q: "Search" }}>
              <Field label="Name or domain" className="min-w-56 flex-1">
                <Input dense name="q" autoComplete="off" defaultValue={search.q} />
              </Field>
            </FilterBar>
            {data.items.length === 0 ? (
              <EmptyReadState
                resource="companies"
                title={filtered ? "No companies match this search" : "No companies yet"}
                resetHref={filtered ? PATH : undefined}
              />
            ) : (
              <Table
                caption="Companies"
                minWidth="min-w-[56rem]"
                head={
                  <>
                    <Th>Company</Th>
                    <Th>Country</Th>
                    <Th>Hiring</Th>
                    <Th>Sources</Th>
                    <Th align="right">Goals</Th>
                    <Th align="right">Users</Th>
                  </>
                }
              >
                {data.items.map((company) => (
                  <Tr key={company.domain} interactive>
                    <Td>
                      <CellStack
                        title={
                          <RowLink href={`${PATH}/${encodeURIComponent(company.domain)}`}>
                            {company.domain}
                          </RowLink>
                        }
                        detail={company.names.join(", ") || undefined}
                      />
                    </Td>
                    <Td muted>{company.country ?? "-"}</Td>
                    <Td>
                      <Yes value={company.hiring} />
                    </Td>
                    <Td muted>{company.sources.join(", ") || "-"}</Td>
                    <Td numeric>{count(company.affected_goals)}</Td>
                    <Td numeric>{count(company.affected_users)}</Td>
                  </Tr>
                ))}
              </Table>
            )}
            <CursorPager
              pathname={PATH}
              search={search}
              nextCursor={data.next_cursor}
              count={data.items.length}
            />
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
