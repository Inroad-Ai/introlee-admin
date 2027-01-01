import { TabLinks } from "@/components/ui/SegmentedLinks";

export function RunsNav({ active }: { active: "/runs" | "/runs/failures" | "/runs/jobs" }) {
  return (
    <TabLinks
      label="Runs sections"
      items={[
        ["/runs", "Runs"],
        ["/runs/failures", "Failures"],
        ["/runs/jobs", "Jobs"],
      ].map(([href, label]) => ({ href: href!, label: label!, active: active === href }))}
    />
  );
}
