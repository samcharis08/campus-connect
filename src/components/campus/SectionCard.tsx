import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** White rounded panel with a title row — the base container for dashboard sections. */
export function SectionCard({ title, description, action, className, children }: SectionCardProps) {
  return (
    <section className={cn("rounded-xl border bg-card p-5 shadow-card sm:p-6", className)}>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-foreground">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Small "Label ↗" text action used in section headers. */
export function SectionAction({
  children,
  onClick,
  to,
}: {
  children: ReactNode;
  onClick?: () => void;
  to?: "/" | "/events" | "/tickets" | "/organizations" | "/saved" | "/organiser";
}) {
  const classes =
    "inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-foreground hover:text-brand";
  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
        <ArrowUpRight className="size-4" />
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes}>
      {children}
      <ArrowUpRight className="size-4" />
    </button>
  );
}
