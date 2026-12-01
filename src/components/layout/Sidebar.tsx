import { ArrowRight, ChevronDown } from "lucide-react";
import type { Workspace } from "@/types/campus";
import { NavItem } from "./NavItem";
import { primaryNav, secondaryNav } from "./nav-config";

export function Brand() {
  return (
    <div>
      <p className="text-2xl font-bold tracking-tight text-foreground">
        campusconnect<span className="text-brand">.</span>
      </p>
      <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">Your campus, connected</p>
    </div>
  );
}

export function SidebarContent({ workspace, onNavigate }: { workspace: Workspace; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col px-4 py-7">
      <div className="px-2"><Brand /></div>
      <button
        type="button"
        className="mt-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-muted px-3 py-3 text-left"
      >
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{workspace.universityName}</span>
          <span className="block truncate text-xs text-muted-foreground">{workspace.label}</span>
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </button>
      <p className="mt-8 px-3 text-xs uppercase tracking-wide text-muted-foreground">Your campus</p>
      <nav className="mt-3 space-y-1">
        {primaryNav.map((item) => <NavItem key={item.label} item={item} {...(onNavigate ? { onNavigate } : {})} />)}
      </nav>
      <div className="mt-auto pt-8">
        <div className="rounded-xl bg-secondary p-4">
          <p className="font-semibold">Find your people.</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            New interests. Good company. Make campus feel like you.
          </p>
          <button type="button" className="mt-4 flex w-full items-center justify-between text-sm font-semibold">
            Explore organizations <ArrowRight className="size-4" />
          </button>
        </div>
        <nav className="mt-6 space-y-1">
          {secondaryNav.map((item) => <NavItem key={item.label} item={item} />)}
        </nav>
        <p className="mt-6 px-3 text-xs text-muted-foreground">© 2026 CampusConnect</p>
      </div>
    </div>
  );
}
