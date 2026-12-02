import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { useCampusStateOptional } from "@/context/CampusStateContext";
import { cn } from "@/lib/utils";
import type { Workspace, WorkspaceMode } from "@/types/campus";
import { NavItem } from "./NavItem";
import { adminNav, organiserNav, primaryNav, secondaryNav } from "./nav-config";

export function Brand() {
  return (
    <div>
      <p className="text-2xl font-bold tracking-tight text-foreground">
        campusconnect<span className="text-brand">.</span>
      </p>
      <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
        Your campus, connected
      </p>
    </div>
  );
}

const WORKSPACE_OPTIONS: {
  mode: WorkspaceMode;
  label: string;
  description: string;
  to: "/" | "/organiser" | "/admin";
}[] = [
  {
    mode: "student",
    label: "Student workspace",
    description: "Discover events, tickets & clubs",
    to: "/",
  },
  {
    mode: "organiser",
    label: "Organiser workspace",
    description: "Host events & track attendees",
    to: "/organiser",
  },
  {
    mode: "admin",
    label: "Admin workspace",
    description: "Approve events & verify clubs",
    to: "/admin",
  },
];

export function SidebarContent({
  workspace,
  onNavigate,
}: {
  workspace: Workspace;
  onNavigate?: () => void;
}) {
  const navigate = useNavigate();
  const campusState = useCampusStateOptional();
  const workspaceMode = campusState?.workspaceMode ?? "student";
  const displayWorkspace = campusState?.activeWorkspace ?? workspace;

  const [menuOpen, setMenuOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleSelectWorkspace = (option: (typeof WORKSPACE_OPTIONS)[number]) => {
    campusState?.setWorkspaceMode(option.mode);
    setMenuOpen(false);
    onNavigate?.();
    void navigate({ to: option.to });
  };

  const navItems =
    workspaceMode === "admin"
      ? adminNav
      : workspaceMode === "organiser"
        ? organiserNav
        : primaryNav;

  return (
    <div className="flex h-full flex-col px-4 py-7">
      <div className="px-2">
        <Brand />
      </div>

      <div ref={switcherRef} className="relative mt-8">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-label="Switch workspace"
          className={cn(
            "grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-muted px-3 py-3 text-left transition-colors hover:bg-muted/80",
            menuOpen && "ring-2 ring-ring/30",
          )}
        >
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-foreground">
              {displayWorkspace.universityName}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {displayWorkspace.label}
            </span>
          </span>
          <ChevronDown
            className={cn(
              "size-4 text-muted-foreground transition-transform duration-150",
              menuOpen && "rotate-180",
            )}
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label="Workspace options"
            className="absolute left-0 right-0 top-full z-30 mt-2 rounded-xl border bg-card p-1.5 shadow-lg"
          >
            <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Switch workspace
            </p>
            <div className="mt-0.5 space-y-1">
              {WORKSPACE_OPTIONS.map((option) => {
                const isActive = workspaceMode === option.mode;
                return (
                  <button
                    key={option.mode}
                    type="button"
                    role="menuitem"
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => handleSelectWorkspace(option)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors",
                      isActive
                        ? "bg-secondary text-brand-strong"
                        : "text-foreground hover:bg-muted",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{option.label}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    </span>
                    {isActive && <Check className="size-4 shrink-0 text-brand" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <p className="mt-8 px-3 text-xs uppercase tracking-wide text-muted-foreground">
        {workspaceMode === "admin"
          ? "Admin tools"
          : workspaceMode === "organiser"
            ? "Organiser tools"
            : "Your campus"}
      </p>
      <nav className="mt-3 space-y-1">
        {navItems.map((item) => (
          <NavItem key={item.label} item={item} {...(onNavigate ? { onNavigate } : {})} />
        ))}
      </nav>
      <div className="mt-auto pt-8">
        <div className="rounded-xl bg-secondary p-4">
          <p className="font-semibold">Find your people.</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            New interests. Good company. Make campus feel like you.
          </p>
          <Link
            to="/organizations"
            onClick={onNavigate}
            className="mt-4 flex w-full items-center justify-between text-sm font-semibold text-foreground transition-colors hover:text-brand"
          >
            Explore organizations <ArrowRight className="size-4" />
          </Link>
        </div>
        <nav className="mt-6 space-y-1">
          {secondaryNav.map((item) => (
            <NavItem key={item.label} item={item} {...(onNavigate ? { onNavigate } : {})} />
          ))}
        </nav>
        <p className="mt-6 px-3 text-xs text-muted-foreground">© 2026 CampusConnect</p>
      </div>
    </div>
  );
}
