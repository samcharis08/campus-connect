import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flag,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { categoryTone } from "@/components/campus/CategoryTag";
import { SectionAction, SectionCard } from "@/components/campus/SectionCard";
import { StatCard } from "@/components/campus/StatCard";
import { Button } from "@/components/ui/button";
import { useCampusState } from "@/context/CampusStateContext";
import { formatShortDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { organizationsQuery } from "@/services/organizations";
import type { EventModerationStatus } from "@/types/campus";

type ModerationFilter = "all" | EventModerationStatus;
type OrgVerificationFilter = "all" | "verified" | "unverified";

const STATUS_BADGE: Record<
  EventModerationStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  approved: {
    label: "Approved",
    className: "bg-secondary text-brand-strong border-brand/20",
    icon: CheckCircle2,
  },
  pending: {
    label: "Pending Review",
    className: "bg-tag-arts text-tag-arts-foreground border-transparent",
    icon: Clock,
  },
  flagged: {
    label: "Flagged",
    className: "bg-destructive/10 text-destructive border-destructive/20",
    icon: AlertTriangle,
  },
};

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Campus Admin Overview · CampusConnect" },
      {
        name: "description",
        content:
          "Monitor platform activity, approve club events, and manage student organizations across Mountain Top University.",
      },
      { property: "og:title", content: "Campus Admin Overview · CampusConnect" },
      {
        property: "og:description",
        content:
          "Monitor platform activity, approve club events, and manage student organizations across Mountain Top University.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(organizationsQuery),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const { data } = useSuspenseQuery(organizationsQuery);
  const { student, workspace } = data;
  const { events, organizations, setWorkspaceMode, setEventModerationStatus, toggleOrgVerified } =
    useCampusState();

  const didMountRef = useRef(false);
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      setWorkspaceMode("admin");
    }
  }, [setWorkspaceMode]);

  const [moderationFilter, setModerationFilter] = useState<ModerationFilter>("all");
  const [eventSearch, setEventSearch] = useState("");
  const [orgFilter, setOrgFilter] = useState<OrgVerificationFilter>("all");

  const totalRegistrations = useMemo(() => {
    return events.reduce((sum, ev) => {
      const capacity = ev.capacity ?? 100;
      const remaining = ev.spotsRemaining ?? 0;
      return sum + Math.max(0, capacity - remaining);
    }, 0);
  }, [events]);

  const statusCounts = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let flagged = 0;
    for (const ev of events) {
      const status = ev.moderationStatus ?? "approved";
      if (status === "pending") pending += 1;
      else if (status === "flagged") flagged += 1;
      else approved += 1;
    }
    return { approved, pending, flagged };
  }, [events]);

  const orderedEvents = useMemo(() => {
    const query = eventSearch.trim().toLowerCase();
    const priority: Record<EventModerationStatus, number> = {
      pending: 0,
      flagged: 1,
      approved: 2,
    };

    return events
      .filter((ev) => {
        const status = ev.moderationStatus ?? "approved";
        if (moderationFilter !== "all" && status !== moderationFilter) return false;
        if (!query) return true;
        return (
          ev.title.toLowerCase().includes(query) ||
          ev.organizer.toLowerCase().includes(query) ||
          ev.location.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const aIsCustom = a.id.startsWith("evt_org_") ? 0 : 1;
        const bIsCustom = b.id.startsWith("evt_org_") ? 0 : 1;
        if (aIsCustom !== bIsCustom) return aIsCustom - bIsCustom;

        const aStatus = a.moderationStatus ?? "approved";
        const bStatus = b.moderationStatus ?? "approved";
        if (priority[aStatus] !== priority[bStatus]) {
          return priority[aStatus] - priority[bStatus];
        }

        return b.startsAt.localeCompare(a.startsAt);
      });
  }, [events, moderationFilter, eventSearch]);

  const eventsHostedByOrg = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ev of events) {
      counts.set(ev.organizer, (counts.get(ev.organizer) ?? 0) + 1);
    }
    return counts;
  }, [events]);

  const verifiedOrgCount = useMemo(
    () => organizations.filter((org) => Boolean(org.isVerified)).length,
    [organizations],
  );

  const filteredOrganizations = useMemo(() => {
    return organizations.filter((org) => {
      if (orgFilter === "verified") return Boolean(org.isVerified);
      if (orgFilter === "unverified") return !org.isVerified;
      return true;
    });
  }, [organizations, orgFilter]);

  return (
    <AppShell student={student} workspace={workspace}>
      <PageHeader
        title="Campus Admin Overview"
        description="Monitor platform activity, approve club events, and manage student organizations across Mountain Top University."
        actions={
          <div className="inline-flex items-center gap-2 self-start rounded-xl border bg-card px-4 py-2.5 text-sm shadow-card sm:self-auto">
            <ShieldCheck className="size-4 text-brand" />
            <span className="font-medium text-foreground">
              {verifiedOrgCount} of {organizations.length} clubs verified
            </span>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Campus Events"
          value={events.length}
          hint="Submitted across student clubs"
          icon={CalendarDays}
        />
        <StatCard
          label="Active Organizations"
          value={organizations.length}
          hint={`${verifiedOrgCount} verified on campus`}
          icon={Building2}
        />
        <StatCard
          label="Total Student Registrations"
          value={totalRegistrations}
          hint="Combined seats reserved across events"
          icon={Ticket}
        />
        <StatCard
          label="Pending Approvals"
          value={statusCounts.pending}
          hint="Events awaiting admin review"
          icon={ShieldAlert}
        />
      </div>

      <div className="mt-6 space-y-6">
        <SectionCard
          title="Event Moderation & Approval Queue"
          description="Review newly submitted organiser events, approve listings for student discovery, or flag policy violations."
          action={<SectionAction to="/events">All Campus Events</SectionAction>}
        >
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter moderation queue by status"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: "all", label: "All Events", count: events.length },
                  { id: "pending", label: "Pending Review", count: statusCounts.pending },
                  { id: "approved", label: "Approved", count: statusCounts.approved },
                  { id: "flagged", label: "Flagged", count: statusCounts.flagged },
                ] as const
              ).map((tab) => {
                const isSelected = moderationFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setModerationFilter(tab.id)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                      isSelected
                        ? "border-brand-strong bg-brand-strong text-brand-strong-foreground"
                        : "border-border bg-background text-foreground hover:bg-accent",
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[11px] font-semibold",
                        isSelected
                          ? "bg-card/20 text-brand-strong-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="flex h-10 w-full items-center gap-2.5 rounded-lg bg-muted px-3 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-ring/40 lg:max-w-xs">
              <Search className="size-4 shrink-0" />
              <input
                type="search"
                value={eventSearch}
                onChange={(e) => setEventSearch(e.target.value)}
                placeholder="Search queue by event or club"
                aria-label="Search event moderation queue"
                className="min-w-0 flex-1 bg-transparent text-foreground outline-hidden placeholder:text-muted-foreground"
              />
            </label>
          </div>

          {orderedEvents.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[46rem] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-3">Event & Club</th>
                    <th className="px-4 py-3">Date & Venue</th>
                    <th className="px-4 py-3">Capacity</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y bg-card">
                  {orderedEvents.map((ev) => {
                    const status = ev.moderationStatus ?? "approved";
                    const badge = STATUS_BADGE[status];
                    const StatusIcon = badge.icon;
                    const primaryCategory = ev.categories[0];
                    const capacity = ev.capacity ?? 100;
                    const remaining = ev.spotsRemaining ?? 0;
                    const filled = Math.max(0, capacity - remaining);

                    return (
                      <tr key={ev.id} className="transition-colors hover:bg-muted/25">
                        <td className="px-4 py-3.5 align-top">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                "inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide",
                                categoryTone(primaryCategory),
                              )}
                            >
                              {ev.categoryLabel}
                            </span>
                            {ev.id.startsWith("evt_org_") && (
                              <span className="rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-brand-strong">
                                Organiser submission
                              </span>
                            )}
                          </div>
                          <Link
                            to="/events/$eventId"
                            params={{ eventId: ev.id }}
                            className="mt-1.5 block font-semibold text-foreground hover:text-brand hover:underline"
                          >
                            {ev.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">{ev.organizer}</p>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <p className="font-medium text-foreground">
                            {formatShortDate(ev.startsAt)} · {formatTime(ev.startsAt)}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3.5 shrink-0 text-brand" />
                            {ev.location}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <p className="font-semibold text-foreground">
                            {filled} / {capacity}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {remaining} spots left
                          </p>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold",
                              badge.className,
                            )}
                          >
                            <StatusIcon className="size-3.5" />
                            {badge.label}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 align-top text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant={status === "approved" ? "secondary" : "default"}
                              disabled={status === "approved"}
                              aria-label={`Approve ${ev.title}`}
                              onClick={() => setEventModerationStatus(ev.id, "approved")}
                            >
                              <CheckCircle2 className="size-3.5" />
                              Approve
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={status === "flagged"}
                              aria-label={`Flag / Unpublish ${ev.title}`}
                              onClick={() => setEventModerationStatus(ev.id, "flagged")}
                              className={cn(
                                status !== "flagged" &&
                                  "text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive",
                              )}
                            >
                              <Flag className="size-3.5" />
                              Flag / Unpublish
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed bg-muted/30 p-8 text-center">
              <p className="text-sm font-medium text-foreground">
                No events match the selected moderation filter.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setModerationFilter("all");
                  setEventSearch("");
                }}
              >
                Show all events
              </Button>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Organization Verification Directory"
          description="Verify recognized campus clubs and societies so students can trust official listings and club organizers."
          action={<SectionAction to="/organizations">All Organizations</SectionAction>}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter organizations by verification status"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: "all", label: "All Clubs", count: organizations.length },
                  { id: "verified", label: "Verified", count: verifiedOrgCount },
                  {
                    id: "unverified",
                    label: "Needs Verification",
                    count: organizations.length - verifiedOrgCount,
                  },
                ] as const
              ).map((tab) => {
                const isSelected = orgFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setOrgFilter(tab.id)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                      isSelected
                        ? "border-brand-strong bg-brand-strong text-brand-strong-foreground"
                        : "border-border bg-background text-foreground hover:bg-accent",
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[11px] font-semibold",
                        isSelected
                          ? "bg-card/20 text-brand-strong-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Members</th>
                  <th className="px-4 py-3">Events Hosted</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y bg-card">
                {filteredOrganizations.map((org) => {
                  const verified = Boolean(org.isVerified);
                  const hostedCount = eventsHostedByOrg.get(org.name) ?? 0;

                  return (
                    <tr key={org.id} className="transition-colors hover:bg-muted/25">
                      <td className="px-4 py-3.5 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-brand">
                            <Users className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">{org.name}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {org.officerName} · {org.officerRole}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-middle">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide",
                            categoryTone(org.category),
                          )}
                        >
                          {org.categoryLabel}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 align-middle font-medium text-foreground">
                        {org.memberCount}
                      </td>

                      <td className="px-4 py-3.5 align-middle font-medium text-foreground">
                        {hostedCount} {hostedCount === 1 ? "event" : "events"}
                      </td>

                      <td className="px-4 py-3.5 align-middle">
                        {verified ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-brand/20 bg-secondary px-2.5 py-1 text-xs font-semibold text-brand-strong">
                            <BadgeCheck className="size-3.5 text-brand" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-tag-arts px-2.5 py-1 text-xs font-semibold text-tag-arts-foreground">
                            <Clock className="size-3.5" />
                            Unverified
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-middle text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant={verified ? "outline" : "default"}
                          aria-label={
                            verified ? `Revoke verification for ${org.name}` : `Verify ${org.name}`
                          }
                          onClick={() => toggleOrgVerified(org.id)}
                        >
                          {verified ? "Revoke" : "Verify club"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </AppShell>
  );
}
