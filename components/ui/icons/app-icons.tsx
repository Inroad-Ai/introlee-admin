import { Icon, type IconProps } from "./Icon";

/** Points the direction the collapse toggle will move things. */
export function ChevronIcon({ isFlipped }: { isFlipped: boolean }) {
  return (
    <Icon className={`h-4 w-4 transition-transform ${isFlipped ? "rotate-180" : ""}`}>
      <path d="M10 3.5 5.5 8l4.5 4.5" />
    </Icon>
  );
}

/** Points down when closed ("click to reveal what's below"), flips to
 * point up when open - the accordion-disclosure convention, distinct from
 * ChevronIcon's left/right pointing, which is for things that move
 * sideways (the collapse toggle). */
export function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <Icon className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}>
      <path d="M3.5 6 8 10.5 12.5 6" />
    </Icon>
  );
}

export function GridIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="1.75" y="1.75" width="5.5" height="5.5" rx="1.25" />
      <rect x="8.75" y="1.75" width="5.5" height="5.5" rx="1.25" />
      <rect x="1.75" y="8.75" width="5.5" height="5.5" rx="1.25" />
      <rect x="8.75" y="8.75" width="5.5" height="5.5" rx="1.25" />
    </Icon>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="7.25" cy="7.25" r="4.5" />
      <path d="M10.6 10.6 13.75 13.75" />
    </Icon>
  );
}

export function BuildingIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M1.75 13.75h12.5" />
      <path d="M3.5 13.75V3a.75.75 0 0 1 .75-.75h4.5A.75.75 0 0 1 9.5 3v10.75" />
      <path d="M9.5 6.75h2.25a.75.75 0 0 1 .75.75v6.25" />
      <path d="M5.25 5h2M5.25 7.75h2" />
      <path d="M5.75 13.75v-2.5h1.5v2.5" />
    </Icon>
  );
}

export function SlidersIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M2 4.25h2.25M7.75 4.25H14M2 11.75h6.75M12.25 11.75H14" />
      <circle cx="6" cy="4.25" r="1.75" />
      <circle cx="10.5" cy="11.75" r="1.75" />
    </Icon>
  );
}

export function PlugIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M5.5 1.75v3M10.5 1.75v3" />
      <path d="M3.75 4.75h8.5v2.5a4.25 4.25 0 0 1-4.25 4.25 4.25 4.25 0 0 1-4.25-4.25v-2.5Z" />
      <path d="M8 11.5v2.75" />
    </Icon>
  );
}

export function DocumentSearchIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M9 1.75H4a.75.75 0 0 0-.75.75v10.5c0 .414.336.75.75.75h3.25" />
      <path d="M9 1.75 12.25 5v1.5" />
      <path d="M9 1.75V5h3.25" />
      <circle cx="9.25" cy="10.25" r="2.25" />
      <path d="M11 12l1.75 1.75" />
    </Icon>
  );
}

export function ArrowLeftIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M13.5 8h-11M7 3.5 2.5 8 7 12.5" />
    </Icon>
  );
}

export function AlertCircleIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 5.25v3.5" />
      <circle cx="8" cy="10.75" r="0.75" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </Icon>
  );
}

export function SignOutIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6.25 2.75H3.5a.75.75 0 0 0-.75.75v9a.75.75 0 0 0 .75.75h2.75" />
      <path d="M9.5 5.25 12.25 8 9.5 10.75M12.25 8H6.5" />
    </Icon>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
    </Icon>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3.75 3.75 12.25 12.25M12.25 3.75 3.75 12.25" />
    </Icon>
  );
}
