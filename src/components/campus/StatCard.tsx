import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
}

export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-card">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <p className="truncate text-sm text-muted-foreground">{label}</p>
        <Icon className="size-5 shrink-0 text-brand" strokeWidth={1.75} />
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        {String(value).padStart(2, "0")}
      </p>
      <p className="mt-3 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
