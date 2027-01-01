import { SegmentedLinks } from "@/components/ui/SegmentedLinks";
import { hrefWith } from "@/lib/hrefs";

export function DaysTabs({
  pathname,
  search,
  value,
}: {
  pathname: string;
  search: Record<string, string | undefined>;
  value: string;
}) {
  return (
    <SegmentedLinks
      label="Time range"
      items={["7", "30", "90"].map((d) => ({
        href: hrefWith(pathname, search, { days: d }),
        label: `${d} days`,
        active: value === d,
      }))}
    />
  );
}
