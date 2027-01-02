import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { When } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, short } from "@/app/(admin)/(panel)/_lib/format";
import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";

const PATH = "/users";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  try {
    const data = await panelGet(token, "/admin/panel/users", {
      query: { q: search.q, cursor: search.cursor },
    });
    const filtered = Boolean(search.q?.trim());
    return (
      <>
        <PageHeader
          title="People"
          description="Who uses Introlee and what did Introlee do for each of them?"
        />
        <Panel flush title="People">
          <FilterBar pathname={PATH} search={search} labels={{ q: "Search" }}>
            <Field label="User id or email start" className="min-w-56 flex-1">
              <Input
                dense
                name="q"
                autoComplete="off"
                defaultValue={search.q}
                placeholder="User id or start of email"
              />
            </Field>
          </FilterBar>
          {data.items.length === 0 ? (
            <EmptyReadState
              resource="people"
              title={filtered ? "No one matches this search" : "No people yet"}
              description={
                filtered
                  ? "Check the user id, or type the first letters of the email."
                  : "People appear here once they sign up."
              }
              resetHref={filtered ? PATH : undefined}
            />
          ) : (
            <>
              <Table
                caption="People"
                head={
                  <>
                    <Th>Person</Th>
                    <Th>Status</Th>
                    <Th align="right">Active goals</Th>
                    <Th>Joined</Th>
                    <Th>Last run</Th>
                  </>
                }
              >
                {data.items.map((user) => (
                  <Tr key={user.id} interactive>
                    <Td>
                      <CellStack
                        title={
                          <RowLink href={`${PATH}/${user.id}`}>
                            {user.email ?? user.email_masked ?? "No email"}
                          </RowLink>
                        }
                        detail={
                          <span className="font-mono" title={user.id}>
                            {short(user.id)}
                          </span>
                        }
                      />
                    </Td>
                    <Td>
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <StatusBadge
                          status={user.verified ? "verified" : "unverified"}
                          label={user.verified ? "Verified" : "Not verified"}
                        />
                        {user.disabled ? <StatusBadge status="disabled" /> : null}
                      </span>
                    </Td>
                    <Td numeric>{count(user.active_goals)}</Td>
                    <Td>
                      <When at={user.created_at} dateOnly />
                    </Td>
                    <Td>
                      <When at={user.last_run_at} />
                    </Td>
                  </Tr>
                ))}
              </Table>
              <CursorPager
                pathname={PATH}
                search={search}
                nextCursor={data.next_cursor}
                count={data.items.length}
              />
            </>
          )}
        </Panel>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
