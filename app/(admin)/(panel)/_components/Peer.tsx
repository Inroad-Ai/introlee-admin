import type { Schemas } from "@/app/(admin)/(panel)/_lib/api";
import { Notice } from "@/components/ui/Notice";

const NAMES: Record<string, string> = {
  "inroad-sourcing": "Sourcing",
  "inroad-intelligence": "Intelligence",
  "inroad-agents": "Agents",
};

/** Says plainly when a part of the page comes from a service that did not answer. */
export function PeerNotice({ peers }: { peers: Schemas["PeerState"][] }) {
  const down = peers.filter((peer) => peer.state !== "ok");
  if (down.length === 0) return null;
  return (
    <Notice tone="error" boxed>
      {down
        .map(
          (peer) =>
            `${NAMES[peer.service] ?? peer.service} ${peer.state === "not_configured" ? "is not configured" : "did not answer"}${peer.detail ? ` (${peer.detail})` : ""}; its part of this page is missing.`,
        )
        .join(" ")}
    </Notice>
  );
}
