import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Mail,
  MapPin,
  Search,
  SearchX,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { categoryTone } from "@/components/campus/CategoryTag";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCampusState } from "@/context/CampusStateContext";
import { formatShortDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { organizationsQuery } from "@/services/organizations";
import type { CampusOrganization, EventCategory } from "@/types/campus";

type MembershipFilter = "all" | "joined" | "discover";
type CategoryFilter = "all" | EventCategory;

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All Categories" },
  { value: "technology", label: "Technology" },
  { value: "academic", label: "Academic" },
  { value: "arts", label: "Arts & Culture" },
  { value: "sports", label: "Sports" },
  { value: "wellbeing", label: "Wellbeing" },
];

export const Route = createFileRoute("/organizations")({
  head: () => ({
    meta: [
      { title: "My Organizations · CampusConnect" },
      {
        name: "description",
        content: "Clubs, societies, and student communities you're part of—or can join.",
      },
      { property: "og:title", content: "My Organizations · CampusConnect" },
      {
        property: "og:description",
        content: "Clubs, societies, and student communities you're part of—or can join.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(organizationsQuery),
  component: MyOrganizationsPage,
});

function MyOrganizationsPage() {
  const { data } = useSuspenseQuery(organizationsQuery);
  const { student, workspace } = data;
  const { organizations, events, toggleJoinOrganization } = useCampusState();

  const [searchQuery, setSearchQuery] = useState("");
  const [membershipFilter, setMembershipFilter] = useState<MembershipFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);

  const upcomingEventsByOrg = useMemo(() => {
    const map = new Map<string, typeof events>();
    for (const ev of events) {
      if (ev.isPast) continue;
      const list = map.get(ev.organizer) ?? [];
      list.push(ev);
      map.set(ev.organizer, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    }
    return map;
  }, [events]);

  const joinedCount = useMemo(
    () => organizations.filter((org) => org.isJoined).length,
    [organizations],
  );
  const discoverCount = organizations.length - joinedCount;

  const filteredOrganizations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return organizations.filter((org) => {
      if (membershipFilter === "joined" && !org.isJoined) return false;
      if (membershipFilter === "discover" && org.isJoined) return false;
      if (categoryFilter !== "all" && org.category !== categoryFilter) return false;
      if (!query) return true;
      return (
        org.name.toLowerCase().includes(query) ||
        org.categoryLabel.toLowerCase().includes(query) ||
        org.description.toLowerCase().includes(query)
      );
    });
  }, [organizations, membershipFilter, categoryFilter, searchQuery]);

  const selectedOrg: CampusOrganization | null = useMemo(() => {
    if (!selectedOrgId) return null;
    return organizations.find((org) => org.id === selectedOrgId) ?? null;
  }, [organizations, selectedOrgId]);

  const selectedOrgEvents = useMemo(() => {
    if (!selectedOrg) return [];
    return upcomingEventsByOrg.get(selectedOrg.name) ?? [];
  }, [selectedOrg, upcomingEventsByOrg]);

  const resetFilters = () => {
    setSearchQuery("");
    setMembershipFilter("all");
    setCategoryFilter("all");
  };

  return (
    <AppShell student={student} workspace={workspace}>
      <PageHeader
        title="My Organizations"
        description="Clubs, societies, and student communities you're part of—or can join."
        actions={
          <div className="inline-flex items-center gap-2 self-start rounded-xl border bg-card px-4 py-2.5 text-sm shadow-card sm:self-auto">
            <Users className="size-4 text-brand" />
            <span className="font-medium text-foreground">
              {String(joinedCount).padStart(2, "0")} joined
            </span>
          </div>
        }
      />

      <section className="mb-6 rounded-xl border bg-card p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <label className="flex h-11 w-full items-center gap-3 rounded-lg bg-muted px-3.5 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-ring/40 lg:max-w-md">
              <Search className="size-4 shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search organizations by name, category, or description"
                aria-label="Search organizations by name, category, or description"
                className="min-w-0 flex-1 bg-transparent text-foreground outline-hidden placeholder:text-muted-foreground"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="rounded p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>

            <div
              role="tablist"
              aria-label="Filter organizations by membership"
              className="inline-flex self-start rounded-xl border bg-background p-1"
            >
              {(
                [
                  { id: "all", label: "All Organizations", count: organizations.length },
                  { id: "joined", label: "Joined", count: joinedCount },
                  { id: "discover", label: "Discover", count: discoverCount },
                ] as const
              ).map((tab) => {
                const isSelected = membershipFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setMembershipFilter(tab.id)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
                      isSelected
                        ? "bg-brand-strong text-brand-strong-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-xs font-semibold",
                        isSelected
                          ? "bg-card/20 text-brand-strong-foreground"
                          : "bg-muted text-foreground",
                      )}
                    >
                      {String(tab.count).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Filter organizations by category"
              className="flex flex-wrap items-center gap-2"
            >
              {CATEGORY_OPTIONS.map((option) => {
                const isSelected = categoryFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setCategoryFilter(option.value)}
                    className={cn(
                      "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                      isSelected
                        ? "border-brand-strong bg-secondary text-brand-strong"
                        : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <p className="shrink-0 text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">{filteredOrganizations.length}</span>{" "}
              of {organizations.length} clubs
            </p>
          </div>
        </div>
      </section>

      {filteredOrganizations.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredOrganizations.map((org) => {
            const hostedUpcoming = upcomingEventsByOrg.get(org.name) ?? [];
            const eventCount = hostedUpcoming.length;

            return (
              <article
                key={org.id}
                onClick={() => setSelectedOrgId(org.id)}
                className="group flex cursor-pointer flex-col rounded-xl border bg-card p-5 shadow-card transition-colors hover:border-brand/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium uppercase tracking-wide",
                        categoryTone(org.category),
                      )}
                    >
                      {org.categoryLabel}
                    </span>
                    {org.isJoined && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-brand">
                        <Check className="size-3.5" />
                        Joined
                      </span>
                    )}
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                    <CalendarDays className="size-3.5 text-brand" />
                    {eventCount > 0
                      ? `${eventCount} upcoming ${eventCount === 1 ? "event" : "events"}`
                      : org.activity}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-brand">
                    <Users className="size-5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold tracking-tight text-foreground group-hover:text-brand">
                      {org.name}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {org.memberCount} active members
                    </p>
                  </div>
                </div>

                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {org.description}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOrgId(org.id);
                    }}
                  >
                    View details
                  </Button>

                  <Button
                    type="button"
                    variant={org.isJoined ? "secondary" : "default"}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleJoinOrganization(org.id);
                    }}
                    className={cn(
                      org.isJoined &&
                        "text-brand-strong hover:bg-destructive/10 hover:text-destructive",
                    )}
                  >
                    {org.isJoined ? (
                      <>
                        <Check className="size-4" />
                        Joined · Leave
                      </>
                    ) : (
                      "Join club"
                    )}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="flex flex-col items-center justify-center rounded-xl border bg-card px-6 py-16 text-center shadow-card">
          <div className="flex size-12 items-center justify-center rounded-xl bg-secondary text-brand">
            <SearchX className="size-6" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            {membershipFilter === "joined"
              ? "No joined organizations match your filter"
              : "No matching organizations found"}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {membershipFilter === "joined"
              ? "Try switching to All Organizations or Discover to explore student clubs and societies across campus."
              : "Try clearing your search or switching back to view all campus organizations."}
          </p>
          <Button variant="outline" className="mt-6" onClick={resetFilters}>
            Browse all clubs
          </Button>
        </section>
      )}

      <Dialog open={selectedOrg !== null} onOpenChange={(open) => !open && setSelectedOrgId(null)}>
        {selectedOrg && (
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide",
                    categoryTone(selectedOrg.category),
                  )}
                >
                  {selectedOrg.categoryLabel}
                </span>
                {selectedOrg.isJoined && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2.5 py-0.5 text-xs font-medium text-brand">
                    <Check className="size-3.5" />
                    Joined
                  </span>
                )}
              </div>
              <DialogTitle className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                {selectedOrg.name}
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                {selectedOrg.description}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5">
              <div className="rounded-xl border bg-secondary/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                  Club mission
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                  {selectedOrg.mission}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-card p-3.5">
                  <p className="text-xs text-muted-foreground">Student officer</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <UserRound className="size-4 text-brand" />
                    {selectedOrg.officerName}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{selectedOrg.officerRole}</p>
                </div>

                <div className="rounded-xl border bg-card p-3.5">
                  <p className="text-xs text-muted-foreground">Contact email</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <Mail className="size-4 text-brand" />
                    {selectedOrg.email}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {selectedOrg.memberCount} active members
                  </p>
                </div>

                <div className="rounded-xl border bg-card p-3.5">
                  <p className="text-xs text-muted-foreground">Regular meetings</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <Clock className="size-4 text-brand" />
                    {selectedOrg.meetingSchedule}
                  </p>
                </div>

                <div className="rounded-xl border bg-card p-3.5">
                  <p className="text-xs text-muted-foreground">Campus location</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <MapPin className="size-4 text-brand" />
                    {selectedOrg.location}
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">Upcoming hosted events</h3>
                  <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {selectedOrgEvents.length}
                  </span>
                </div>

                {selectedOrgEvents.length > 0 ? (
                  <div className="space-y-2.5">
                    {selectedOrgEvents.map((ev) => (
                      <Link
                        key={ev.id}
                        to="/events/$eventId"
                        params={{ eventId: ev.id }}
                        onClick={() => setSelectedOrgId(null)}
                        className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3.5 transition-colors hover:border-brand/40 hover:bg-muted/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {ev.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {formatShortDate(ev.startsAt)} · {formatTime(ev.startsAt)} ·{" "}
                            {ev.location}
                          </p>
                        </div>
                        <ArrowRight className="size-4 shrink-0 text-brand" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed bg-muted/30 p-4 text-sm text-muted-foreground">
                    Next club activity:{" "}
                    <span className="font-medium text-foreground">{selectedOrg.activity}</span>.
                    Full campus listings are posted on{" "}
                    <Link
                      to="/events"
                      onClick={() => setSelectedOrgId(null)}
                      className="font-semibold text-brand hover:underline"
                    >
                      Discover Events
                    </Link>
                    .
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="gap-2 sm:justify-between">
              <Button variant="outline" onClick={() => setSelectedOrgId(null)}>
                Close
              </Button>
              <Button
                variant={selectedOrg.isJoined ? "secondary" : "default"}
                onClick={() => toggleJoinOrganization(selectedOrg.id)}
              >
                {selectedOrg.isJoined ? (
                  <>
                    <Check className="size-4" />
                    Joined · Leave organization
                  </>
                ) : (
                  "Join organization"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </AppShell>
  );
}
