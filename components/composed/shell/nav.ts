import type { IconComponent } from "@/components/ui/Icons";
import {
  ActivityIcon,
  BuildingIcon,
  GridIcon,
  HistoryIcon,
  PulseIcon,
  RadarIcon,
  RouteIcon,
  SendIcon,
  ShieldIcon,
  SparkIcon,
  UsersIcon,
} from "@/components/ui/Icons";
import { can, type AdminPermission } from "@/lib/permissions";

export type NavLink = {
  href: string;
  label: string;
  hint: string;
  icon: IconComponent;
  permission: AdminPermission;
};
export type NavSection = { label: string; items: NavLink[] };

/** Pages by area. Each item shows only to roles that can read it. */
const SECTIONS: NavSection[] = [
  {
    label: "Home",
    items: [
      {
        href: "/overview",
        label: "Overview",
        hint: "Is Introlee healthy right now, and what needs a person?",
        icon: GridIcon,
        permission: "stats.read",
      },
      {
        href: "/runs/failures",
        label: "Needs attention",
        hint: "Failed work that needs a person",
        icon: PulseIcon,
        permission: "runs.read",
      },
    ],
  },
  {
    label: "People",
    items: [
      {
        href: "/users",
        label: "People",
        hint: "Who uses Introlee and what did Introlee do for each of them?",
        icon: UsersIcon,
        permission: "users.read",
      },
      {
        href: "/journeys",
        label: "Journeys",
        hint: "Does each journey get people to a result?",
        icon: RouteIcon,
        permission: "stats.read",
      },
      {
        href: "/outreach",
        label: "Messages and sending",
        hint: "What did Introlee write and send?",
        icon: SendIcon,
        permission: "users.read",
      },
      {
        href: "/opportunities",
        label: "Opportunities",
        hint: "Is matching producing good opportunities?",
        icon: SparkIcon,
        permission: "sourcing.read",
      },
    ],
  },
  {
    label: "Work",
    items: [
      {
        href: "/runs",
        label: "Runs and jobs",
        hint: "What ran, what failed, and why?",
        icon: ActivityIcon,
        permission: "runs.read",
      },
      {
        href: "/agent-observability",
        label: "Agent observability",
        hint: "What did the agents do for a person, call by call?",
        icon: RouteIcon,
        permission: "runs.read",
      },
    ],
  },
  {
    label: "Data",
    items: [
      {
        href: "/sources",
        label: "Data sources",
        hint: "Is every feed fresh and inside its quota?",
        icon: RadarIcon,
        permission: "sourcing.read",
      },
      {
        href: "/live-search",
        label: "Live search",
        hint: "Are web providers working and how many credits are left?",
        icon: RadarIcon,
        permission: "sourcing.read",
      },
      {
        href: "/companies",
        label: "Companies",
        hint: "What does Introlee know about a company?",
        icon: BuildingIcon,
        permission: "companies.read",
      },
      {
        href: "/explore",
        label: "Explore",
        hint: "Are industries fresh and are held versions waiting?",
        icon: GridIcon,
        permission: "sourcing.read",
      },
    ],
  },
  {
    label: "Spend",
    items: [
      {
        href: "/ai-usage",
        label: "AI usage",
        hint: "Where do tokens and money go?",
        icon: SparkIcon,
        permission: "ai_usage.read",
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        href: "/health",
        label: "System health",
        hint: "Are services, workers and queues up?",
        icon: PulseIcon,
        permission: "health.read",
      },
      {
        href: "/configuration",
        label: "Configuration",
        hint: "How is each service set up?",
        icon: ShieldIcon,
        permission: "sourcing.read",
      },
      {
        href: "/audit",
        label: "Team and audit",
        hint: "Who can do what, and who did what?",
        icon: HistoryIcon,
        permission: "audit.read_own",
      },
      {
        href: "/staff",
        label: "Manage team",
        hint: "Manage administrators and roles",
        icon: ShieldIcon,
        permission: "admins.manage",
      },
    ],
  },
];

export function visibleSections(permissions: readonly AdminPermission[]): NavSection[] {
  return SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => can(permissions, item.permission)),
  })).filter((section) => section.items.length > 0);
}

export function findLocation(pathname: string) {
  return (
    SECTIONS.flatMap((section) => section.items.map((item) => ({ section: section.label, item })))
      .filter(({ item }) => pathname === item.href || pathname.startsWith(`${item.href}/`))
      .sort((a, b) => b.item.href.length - a.item.href.length)[0] ?? null
  );
}
