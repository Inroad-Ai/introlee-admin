import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { Facts, When } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, words } from "@/app/(admin)/(panel)/_lib/format";
import { CursorPager } from "@/components/composed/CursorPager";
import { EmptyReadState } from "@/components/composed/ReadState";
import { FilterBar } from "@/components/composed/FilterBar";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellLink, Table, Td, Th, Tr } from "@/components/ui/Table";

const PATH = "/explore";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string; industry?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  try {
    const data = await panelGet(token, "/admin/panel/explore", {
      query: { q: search.q, cursor: search.cursor },
    });
    const selected = data.items.find((item) => item.slug === search.industry);
    return (
      <>
        <PageHeader
          title="Explore"
          description="Which industries are published, and what are people asking to explore?"
        />
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(16rem,1fr)]">
          <div className="min-w-0 space-y-5">
            <Panel
              flush
              title="Industries"
              description="Published copies currently available in IntroLee."
            >
              <FilterBar
                pathname={PATH}
                search={search}
                labels={{ q: "Search", industry: "Industry" }}
              >
                <Field label="Industry" className="min-w-48 flex-1">
                  <Input dense name="q" defaultValue={search.q} placeholder="Search industries" />
                </Field>
              </FilterBar>
              {data.items.length ? (
                <Table
                  caption="Industries"
                  minWidth="min-w-[34rem]"
                  head={
                    <>
                      <Th>Industry</Th>
                      <Th>State</Th>
                      <Th>Version</Th>
                      <Th align="right">Companies</Th>
                      <Th>Published</Th>
                    </>
                  }
                >
                  {data.items.map((item) => (
                    <Tr key={item.slug}>
                      <Td>
                        <CellLink
                          href={`${PATH}?${new URLSearchParams({ ...(search.q ? { q: search.q } : {}), ...(search.cursor ? { cursor: search.cursor } : {}), industry: item.slug })}`}
                        >
                          {item.name}
                        </CellLink>
                      </Td>
                      <Td>
                        <StatusBadge status="live" />
                      </Td>
                      <Td>
                        <span className="font-mono text-xs">v{item.version}</span>
                      </Td>
                      <Td numeric>{count(item.companies)}</Td>
                      <Td>
                        <When at={item.published_at} dateOnly />
                      </Td>
                    </Tr>
                  ))}
                </Table>
              ) : (
                <EmptyReadState resource="industries" resetHref={search.q ? PATH : undefined} />
              )}
              <CursorPager
                pathname={PATH}
                search={search}
                nextCursor={data.next_cursor}
                count={data.items.length}
              />
            </Panel>
            <Panel
              flush
              title="Requested industries"
              description="Distinct people per industry, excluding requests removed from their history."
            >
              {data.requested.length ? (
                <Table
                  caption="Requested industries"
                  minWidth="min-w-[24rem]"
                  head={
                    <>
                      <Th>Industry</Th>
                      <Th align="right">People</Th>
                      <Th>Last requested</Th>
                    </>
                  }
                >
                  {data.requested.map((item) => (
                    <Tr key={item.slug}>
                      <Td>{words(item.slug.replaceAll("-", " "))}</Td>
                      <Td numeric>{count(item.people)}</Td>
                      <Td>
                        <When at={item.last_asked_at} />
                      </Td>
                    </Tr>
                  ))}
                </Table>
              ) : (
                <EmptyReadState resource="industry requests" />
              )}
            </Panel>
          </div>
          <Panel title={selected?.name ?? "Industry details"}>
            {selected ? (
              <Facts
                rows={[
                  ["Version", `v${selected.version}`],
                  ["Companies", count(selected.companies)],
                  ["Published", <When key="published" at={selected.published_at} />],
                  ["Synced to IntroLee", <When key="copied" at={selected.copied_at} />],
                ]}
              />
            ) : (
              <p className="text-sm text-ink-muted">
                Select an industry to see its published version and last sync.
              </p>
            )}
            <p className="mt-5 border-t border-line pt-4 text-xs text-ink-faint">
              Held versions and approval are not available in this console yet.
            </p>
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
