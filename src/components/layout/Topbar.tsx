import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  HelpCircle,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Ticket,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCampusStateOptional } from "@/context/CampusStateContext";
import { formatShortDate } from "@/lib/format";
import { mockCampusEvents } from "@/mocks/events";
import { mockCampusOrganizations } from "@/mocks/organizations";
import { cn } from "@/lib/utils";
import { authService } from "@/services/authService";
import type { CampusNotification, Student, Workspace, WorkspaceMode } from "@/types/campus";

interface TopbarProps {
  student: Student;
  workspace: Workspace;
  onOpenMenu: () => void;
}

const ROLE_SWITCH_ITEMS: {
  mode: WorkspaceMode;
  shortLabel: string;
  switchLabel: string;
  menuLabel: string;
  to: "/" | "/organiser" | "/admin";
}[] = [
  {
    mode: "student",
    shortLabel: "Student",
    switchLabel: "Switch to Student",
    menuLabel: "Student workspace",
    to: "/",
  },
  {
    mode: "organiser",
    shortLabel: "Organiser",
    switchLabel: "Switch to Organiser",
    menuLabel: "Organiser workspace",
    to: "/organiser",
  },
  {
    mode: "admin",
    shortLabel: "Admin",
    switchLabel: "Switch to Admin",
    menuLabel: "Admin workspace",
    to: "/admin",
  },
];

export function SearchInput({ placeholder }: { placeholder: string }) {
  const navigate = useNavigate();
  const campusState = useCampusStateOptional();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const allEvents = useMemo(
    () =>
      (campusState?.events ?? mockCampusEvents).filter((ev) => ev.moderationStatus !== "flagged"),
    [campusState?.events],
  );
  const allOrganizations = campusState?.organizations ?? mockCampusOrganizations;

  const trimmed = query.trim().toLowerCase();

  const matchingEvents = useMemo(() => {
    if (!trimmed) return [];
    return allEvents
      .filter(
        (ev) =>
          ev.title.toLowerCase().includes(trimmed) ||
          ev.categoryLabel.toLowerCase().includes(trimmed) ||
          ev.location.toLowerCase().includes(trimmed) ||
          ev.organizer.toLowerCase().includes(trimmed),
      )
      .slice(0, 5);
  }, [allEvents, trimmed]);

  const matchingOrganizations = useMemo(() => {
    if (!trimmed) return [];
    return allOrganizations
      .filter(
        (org) =>
          org.name.toLowerCase().includes(trimmed) ||
          org.categoryLabel.toLowerCase().includes(trimmed),
      )
      .slice(0, 4);
  }, [allOrganizations, trimmed]);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const showDropdown = open && trimmed.length > 0;
  const hasResults = matchingEvents.length > 0 || matchingOrganizations.length > 0;

  const clearAndClose = () => {
    setQuery("");
    setOpen(false);
  };

  const handleSelectEvent = (eventId: string) => {
    clearAndClose();
    void navigate({ to: "/events/$eventId", params: { eventId } });
  };

  const handleSelectOrganization = () => {
    clearAndClose();
    void navigate({ to: "/organizations" });
  };

  const handleViewAllResults = () => {
    const searchQ = query.trim();
    clearAndClose();
    void navigate({
      to: "/events",
      search: searchQ ? { q: searchQ } : {},
    });
  };

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1 max-w-sm">
      <label className="flex h-11 w-full items-center gap-3 rounded-lg bg-muted px-3 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-ring/40">
        <Search className="size-4 shrink-0" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (query.trim()) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && trimmed) {
              e.preventDefault();
              if (matchingEvents[0]) {
                handleSelectEvent(matchingEvents[0].id);
              } else if (matchingOrganizations[0]) {
                handleSelectOrganization();
              } else {
                handleViewAllResults();
              }
            }
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-expanded={showDropdown}
          aria-controls="global-search-results"
          className="min-w-0 flex-1 bg-transparent text-foreground outline-hidden placeholder:text-muted-foreground"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear global search"
            className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded border border-border/70 bg-background/80 px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline">
            ⌘ K
          </kbd>
        )}
      </label>

      {showDropdown && (
        <div
          id="global-search-results"
          role="region"
          aria-label="Global search results"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-lg"
        >
          {hasResults ? (
            <div className="max-h-96 overflow-y-auto divide-y">
              {matchingEvents.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 py-1 text-xs font-medium text-muted-foreground">Events</p>
                  <div className="mt-1 space-y-0.5">
                    {matchingEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => handleSelectEvent(ev.id)}
                        className="flex w-full cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-accent"
                      >
                        <CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground">
                            {ev.title}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {ev.categoryLabel} · {formatShortDate(ev.startsAt)} · {ev.location}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchingOrganizations.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    Organizations
                  </p>
                  <div className="mt-1 space-y-0.5">
                    {matchingOrganizations.map((org) => (
                      <button
                        key={org.id}
                        type="button"
                        onClick={handleSelectOrganization}
                        className="flex w-full cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-accent"
                      >
                        <Users className="mt-0.5 size-4 shrink-0 text-brand" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground">
                            {org.name}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {org.categoryLabel} · {org.memberCount} members
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-muted/40 p-2">
                <button
                  type="button"
                  onClick={handleViewAllResults}
                  className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold text-brand transition-colors hover:bg-accent"
                >
                  <span>View all results in Discover Events</span>
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 text-center">
              <p className="text-sm font-medium text-foreground">No matching events or clubs</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try another keyword or browse all campus events.
              </p>
              <button
                type="button"
                onClick={handleViewAllResults}
                className="mt-3 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand hover:underline"
              >
                Explore Discover Events <ArrowRight className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function Topbar({ student, workspace, onOpenMenu }: TopbarProps) {
  const navigate = useNavigate();
  const campusState = useCampusStateOptional();
  const workspaceMode = campusState?.workspaceMode ?? "student";
  const theme = campusState?.theme ?? "light";
  const authSession = campusState?.authSession;
  const displayName = authSession?.isAuthenticated
    ? authSession.user.fullName
    : campusState?.profile.fullName || `${student.firstName} ${student.lastName}`;
  const displayEmail = authSession?.isAuthenticated
    ? authSession.user.email
    : campusState?.profile.email || student.email || "alex.morgan@mountaintop.edu";
  const displayRole = authSession?.isAuthenticated ? authSession.user.role : workspaceMode;

  const notifications = campusState?.campusNotifications ?? [];
  const unreadCount = campusState?.unreadNotificationCount ?? 0;

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen && !profileOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileOpen && profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notifOpen, profileOpen]);

  const handleRoleSwitch = (item: (typeof ROLE_SWITCH_ITEMS)[number]) => {
    campusState?.setWorkspaceMode(item.mode);
    setProfileOpen(false);
    void navigate({ to: item.to });
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    await authService.logoutSession();
    campusState?.signOut();
    toast.success("Signed out of CampusConnect.");
    void navigate({ to: "/login" });
  };

  const handleNotificationClick = (item: CampusNotification) => {
    campusState?.markNotificationRead(item.id);
    setNotifOpen(false);
    if (item.to === "/events/$eventId" && item.eventId) {
      void navigate({ to: "/events/$eventId", params: { eventId: item.eventId } });
      return;
    }
    if (item.to === "/organizations") {
      void navigate({ to: "/organizations" });
      return;
    }
    void navigate({ to: "/tickets" });
  };

  return (
    <header className="flex h-20 items-center gap-3 border-b bg-card px-4 sm:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open menu"
        onClick={onOpenMenu}
      >
        <Menu />
      </Button>
      <SearchInput placeholder="Search events, clubs, and more" />
      <div className="ml-auto flex shrink-0 items-center gap-3 sm:gap-4">
        <span className="hidden text-sm text-muted-foreground xl:inline">{workspace.semester}</span>
        <button
          type="button"
          onClick={() => campusState?.toggleTheme()}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={theme === "dark"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          {theme === "dark" ? (
            <Sun className="size-4 text-brand" strokeWidth={1.75} />
          ) : (
            <Moon className="size-4" strokeWidth={1.75} />
          )}
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setNotifOpen((prev) => !prev);
            }}
            aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
            aria-expanded={notifOpen}
            aria-haspopup="dialog"
            className={cn(
              "relative inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
              notifOpen && "ring-2 ring-ring/30",
            )}
          >
            <Bell className="size-4" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 size-2 rounded-full bg-brand ring-2 ring-card"
              />
            )}
          </button>

          {notifOpen && (
            <div
              role="dialog"
              aria-label="Campus notifications"
              className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-lg sm:w-96"
            >
              <div className="flex items-center justify-between border-b px-4 py-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-foreground">Notifications</h2>
                  {unreadCount > 0 && (
                    <span className="text-xs font-medium tabular-nums text-brand">
                      {unreadCount} unread
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={unreadCount === 0}
                  onClick={() => campusState?.markAllNotificationsRead()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand transition-colors hover:bg-accent disabled:cursor-default disabled:text-muted-foreground disabled:hover:bg-transparent"
                >
                  <CheckCheck className="size-3.5" />
                  Mark all as read
                </button>
              </div>

              {notifications.length > 0 ? (
                <div className="max-h-80 divide-y overflow-y-auto">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      className={cn(
                        "flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/70",
                        !item.read && "bg-secondary/40",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-1.5 size-2 shrink-0 rounded-full",
                          item.read ? "bg-border" : "bg-brand",
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span
                            className={cn(
                              "truncate text-sm",
                              item.read
                                ? "font-medium text-foreground"
                                : "font-semibold text-foreground",
                            )}
                          >
                            {item.title}
                          </span>
                          <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                            {item.timeLabel}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                  You&apos;re all caught up on campus updates.
                </div>
              )}
            </div>
          )}
        </div>

        <div
          role="group"
          aria-label="Workspace quick switch"
          className="hidden items-center gap-1 rounded-lg border bg-secondary/50 p-1 md:inline-flex"
        >
          <ArrowLeftRight className="ml-1.5 mr-0.5 hidden size-3.5 shrink-0 text-brand md:inline" />
          {ROLE_SWITCH_ITEMS.map((item) => {
            const isActive = workspaceMode === item.mode;
            return (
              <button
                key={item.mode}
                type="button"
                aria-label={isActive ? `${item.shortLabel} workspace active` : item.switchLabel}
                aria-pressed={isActive}
                onClick={() => handleRoleSwitch(item)}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
                  isActive
                    ? "bg-brand-strong text-brand-strong-foreground shadow-xs"
                    : "text-brand-strong hover:bg-secondary",
                )}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <div ref={profileRef} className="relative border-l pl-3 sm:pl-4">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setProfileOpen((prev) => !prev);
            }}
            aria-label="User profile menu"
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-accent",
              profileOpen && "bg-accent",
            )}
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-brand-strong">
              <UserRound className="size-4" strokeWidth={1.75} />
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-sm font-semibold text-foreground">{displayName}</span>
              <span className="block text-xs capitalize text-muted-foreground">
                {workspaceMode}
              </span>
            </span>
          </button>

          {profileOpen && (
            <div
              role="menu"
              aria-label="Account and workspace menu"
              className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border bg-card p-1.5 text-card-foreground shadow-lg"
            >
              <div className="border-b px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                <p className="truncate text-xs text-muted-foreground">{displayEmail}</p>
                <p className="mt-1 text-[11px] font-medium capitalize text-brand">
                  {displayRole} workspace
                </p>
              </div>

              <div className="py-1">
                <Link
                  to="/settings"
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                >
                  <Settings className="size-4 text-muted-foreground" />
                  Settings
                </Link>
                <Link
                  to="/tickets"
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                >
                  <Ticket className="size-4 text-muted-foreground" />
                  My Tickets
                </Link>
                <Link
                  to="/help"
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                >
                  <HelpCircle className="size-4 text-muted-foreground" />
                  Help &amp; Support
                </Link>
              </div>

              <div className="border-t pt-1.5">
                <p className="px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Switch workspace
                </p>
                {ROLE_SWITCH_ITEMS.map((item) => {
                  const isActive = workspaceMode === item.mode;
                  return (
                    <button
                      key={item.mode}
                      type="button"
                      role="menuitem"
                      onClick={() => handleRoleSwitch(item)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm transition-colors",
                        isActive
                          ? "bg-secondary font-semibold text-brand-strong"
                          : "text-foreground hover:bg-accent",
                      )}
                    >
                      <span>{item.menuLabel}</span>
                      {isActive && <Check className="size-4 text-brand" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-1 border-t pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleLogout()}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                >
                  <LogOut className="size-4" />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
