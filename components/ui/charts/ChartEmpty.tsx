export function ChartEmpty({ message, compact = false }: { message: string; compact?: boolean }) {
  return (
    <div
      className={`flex ${compact ? "h-44" : "h-64"} items-center justify-center px-6 text-center`}
    >
      <p className="text-sm text-ink-muted">{message}</p>
    </div>
  );
}
