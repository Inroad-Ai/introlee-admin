import { PeerNotice } from "@/app/(admin)/(panel)/_components/Peer";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { When } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedLinks } from "@/components/ui/SegmentedLinks";
import type { Sourcing } from "@/app/(admin)/(panel)/sources/_types";
import { hrefWith } from "@/lib/hrefs";

import { LiveSearchView } from "./_LiveSearchView";
import { RANGES, type Range } from "./_usage";

const PATH = "/live-search";

export default async function LiveSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const search = await searchParams;
  const range: Range = RANGES.find((value) => value === search.days) ?? "7";
  const token = await requireToken();
  try {
    const data = await panelGet(token, "/admin/panel/sources");
    const sourcing = data.sourcing as Sourcing | null;
    return (
      <>
        <PageHeader
          title="Live search"
          description={
            <>
              Which web providers are used, and are they working?
              {sourcing?.checked_at ? (
                <>
                  {" "}
                  Checked <When at={sourcing.checked_at} />
                </>
              ) : null}
            </>
          }
          actions={
            <SegmentedLinks
              label="Time range"
              items={RANGES.map((value) => ({
                href: hrefWith(PATH, search, { days: value }),
                label: `${value} days`,
                active: value === range,
              }))}
            />
          }
        />
        <div className="space-y-6">
          <PeerNotice peers={data.peers.filter((peer) => peer.service === "inroad-sourcing")} />
          {sourcing ? <LiveSearchView data={sourcing} range={range} /> : null}
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
