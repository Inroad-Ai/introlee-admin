import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { OfferedTool } from "@/app/(admin)/agent-observability/_lib/content";

/** The tools the model could pick from, as chips; the ones it used stand out. */
export function ToolsOffered({ tools, used }: { tools: OfferedTool[]; used: Set<string> }) {
  if (tools.length === 0) return <EmptyState>No tools were offered.</EmptyState>;
  return (
    <ul className="flex flex-wrap gap-2">
      {tools.map((tool) => (
        <li key={tool.name} title={tool.description || undefined}>
          <Badge tone={used.has(tool.name) ? "teal" : "neutral"}>
            {tool.name}
            {used.has(tool.name) ? " · used" : ""}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
