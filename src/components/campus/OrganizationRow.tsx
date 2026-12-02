import { Link } from "@tanstack/react-router";
import { ArrowRight, Users } from "lucide-react";
import type { Organization } from "@/types/campus";

export function OrganizationRow({ org }: { org: Organization }) {
  return (
    <Link
      to="/organizations"
      className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3.5 text-left transition-colors hover:bg-muted/50"
    >
      <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Users className="size-5" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-semibold text-foreground">{org.name}</span>
        <span className="block truncate text-sm text-muted-foreground">{org.activity}</span>
      </span>
      <ArrowRight className="size-4 text-foreground" />
    </Link>
  );
}
