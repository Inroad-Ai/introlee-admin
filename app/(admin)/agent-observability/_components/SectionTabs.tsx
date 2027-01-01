import { TabLinks } from "@/components/ui/SegmentedLinks";

const TABS = [
  { href: "/agent-observability", label: "People" },
  { href: "/agent-observability/weak-spots", label: "Weak spots" },
  { href: "/agent-observability/failures", label: "Failed calls" },
  { href: "/agent-observability/evals", label: "Evals" },
];

export function SectionTabs({ active }: { active: string }) {
  return (
    <TabLinks
      label="Agent observability sections"
      items={TABS.map((tab) => ({ ...tab, active: tab.href === active }))}
    />
  );
}
