"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { AdminPermission } from "@/lib/permissions";

import { findLocation, visibleSections } from "./nav";

export function SidebarNav({
  permissions,
  onNavigate,
}: {
  permissions: readonly AdminPermission[];
  onNavigate?: () => void;
}) {
  const activeHref = findLocation(usePathname())?.item.href;
  return (
    <nav aria-label="Admin navigation" className="flex flex-col gap-4">
      {visibleSections(permissions).map((section) => (
        <div key={section.label} role="group" aria-label={section.label}>
          <p aria-hidden className="px-3 pb-2 text-xs font-sans-medium text-ink-faint">
            {section.label}
          </p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map(({ href, label, icon: Icon }) => {
              const active = href === activeHref;
              return (
                <li key={href}>
                  <Link
                    prefetch={false}
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex h-9 items-center gap-3 rounded-nest px-3 text-sm font-sans-medium transition duration-fast ease-standard ${
                      active
                        ? "bg-accent-subtle text-accent before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-r-full before:bg-signal-amber"
                        : "text-ink-muted hover:bg-ink/5 hover:text-ink"
                    }`}
                  >
                    <Icon />
                    <span className="truncate">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
