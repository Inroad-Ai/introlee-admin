import { Icon, type IconProps } from "./Icon";

export function SparkIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
      <path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z" />
    </Icon>
  );
}

export function LockIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

export function SendIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M21 3 10 14" />
      <path d="M21 3l-7 18-4-7-7-4z" />
    </Icon>
  );
}

export function RouteIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M6 5v14" />
      <path d="M10 12h9" />
      <path d="M15 7.5 19.5 12 15 16.5" />
    </Icon>
  );
}
