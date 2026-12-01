import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import type { NavEntry } from "./nav-config";

const base =
  "group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors";

export function NavItem({ item, onNavigate }: { item: NavEntry; onNavigate?: () => void }) {
  const Icon = item.icon;
  const content = (
    <>
      <Icon className="size-5 shrink-0" strokeWidth={1.75} />
      <span className="truncate">{item.label}</span>
    </>
  );
  if (!item.to) {
    return (
      <button type="button" title="Coming soon" className={cn(base, "text-sidebar-foreground hover:bg-muted")}>
        {content}
      </button>
    );
  }
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      className={cn(base, "text-sidebar-foreground hover:bg-muted")}
      activeOptions={{ exact: item.to === "/" }}
      activeProps={{
        className:
          "bg-sidebar-accent font-semibold text-sidebar-accent-foreground hover:bg-sidebar-accent before:absolute before:-left-4 before:top-2 before:bottom-2 before:w-1 before:rounded-r before:bg-brand",
      }}
    >
      {content}
    </Link>
  );
}
