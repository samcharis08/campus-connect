import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  to?: "/tickets" | "/saved" | "/organizations" | "/events" | "/organiser" | "/admin";
}

export function StatCard({ label, value, hint, icon: Icon, to }: StatCardProps) {
  const content = (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <p className="truncate text-sm text-muted-foreground">{label}</p>
        <Icon className="size-5 shrink-0 text-brand" strokeWidth={1.75} />
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-foreground">
        {String(value).padStart(2, "0")}
      </p>
      <p className="mt-3 text-xs text-muted-foreground">{hint}</p>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="block cursor-pointer rounded-xl border bg-card p-5 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        {content}
      </Link>
    );
  }

  return <div className="rounded-xl border bg-card p-5 shadow-card">{content}</div>;
}
