import type { IconComponent } from "@/components/ui/Icons";
import { UsersIcon } from "@/components/ui/Icons";
import { can, type AdminPermission } from "@/lib/permissions";

import { visibleSections } from "./nav";

export type PaletteCommand = {
  group: "Find" | "Pages";
  label: string;
  hint: string;
  href: string;
  icon: IconComponent;
};

/** Every command is a link to a filtered page. Nothing is searched from the
 * browser, so the palette needs no API access of its own. */
export function paletteCommands(
  query: string,
  permissions: readonly AdminPermission[],
): PaletteCommand[] {
  const term = query.trim();
  const value = encodeURIComponent(term);
  const find = (
    permission: AdminPermission,
    command: Omit<PaletteCommand, "group">,
  ): PaletteCommand[] => (can(permissions, permission) ? [{ group: "Find", ...command }] : []);

  const pages = visibleSections(permissions)
    .flatMap((section) => section.items)
    .filter((item) => `${item.label} ${item.hint}`.toLowerCase().includes(term.toLowerCase()))
    .map(({ label, hint, href, icon }): PaletteCommand => ({
      group: "Pages",
      label,
      hint,
      href,
      icon,
    }));
  if (!term) return pages;

  return [
    ...pages,
    ...find("runs.read", {
      label: "Find person",
      hint: `Email or name contains ${term}`,
      href: `/agent-observability?person=${value}`,
      icon: UsersIcon,
    }),
  ];
}
