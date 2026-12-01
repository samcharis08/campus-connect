import { dayAndMonth } from "@/lib/format";

export function DateBadge({ iso }: { iso: string }) {
  const { day, month } = dayAndMonth(iso);
  return (
    <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg border bg-card">
      <span className="text-xl font-bold leading-none text-foreground">{day}</span>
      <span className="mt-1 text-[11px] text-muted-foreground">{month}</span>
    </div>
  );
}
