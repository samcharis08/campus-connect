import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { categoryTone } from "@/components/campus/CategoryTag";
import { DateBadge } from "@/components/campus/DateBadge";
import { SectionAction, SectionCard } from "@/components/campus/SectionCard";
import { StatCard } from "@/components/campus/StatCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCampusState } from "@/context/CampusStateContext";
import { formatShortDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { organizationsQuery } from "@/services/organizations";
import type { EventCategory } from "@/types/campus";

const CATEGORY_LABELS: Record<EventCategory, string> = {
  technology: "Technology",
  academic: "Academic",
  arts: "Arts & Culture",
  sports: "Sports",
  wellbeing: "Wellbeing",
};

export const Route = createFileRoute("/organiser")({
  head: () => ({
    meta: [
      { title: "Organiser workspace · CampusConnect" },
      {
        name: "description",
        content: "Manage your club events, registrations, and upcoming campus schedule.",
      },
      { property: "og:title", content: "Organiser workspace · CampusConnect" },
      {
        property: "og:description",
        content: "Manage your club events, registrations, and upcoming campus schedule.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(organizationsQuery),
  component: OrganiserWorkspacePage,
});

function OrganiserWorkspacePage() {
  const { data } = useSuspenseQuery(organizationsQuery);
  const { student, workspace } = data;
  const { events, organizations, setWorkspaceMode, createEvent } = useCampusState();

  const didMountRef = useRef(false);
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      setWorkspaceMode("organiser");
    }
  }, [setWorkspaceMode]);

  const joinedOrgs = useMemo(() => organizations.filter((org) => org.isJoined), [organizations]);

  const managedOrgNames = useMemo(() => new Set(joinedOrgs.map((org) => org.name)), [joinedOrgs]);

  const hostedEvents = useMemo(() => {
    const upcoming = events.filter((ev) => !ev.isPast);
    const prioritized = upcoming.filter((ev) => managedOrgNames.has(ev.organizer));
    const list = prioritized.length >= 3 ? prioritized : upcoming.slice(0, 5);
    return [...list].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  }, [events, managedOrgNames]);

  const totalRegisteredSeats = useMemo(() => {
    return hostedEvents.reduce((sum, ev) => {
      const capacity = ev.capacity ?? 100;
      const remaining = ev.spotsRemaining ?? 25;
      return sum + Math.max(0, capacity - remaining);
    }, 0);
  }, [hostedEvents]);

  const avgFillRate = useMemo(() => {
    if (hostedEvents.length === 0) return 0;
    const totalPct = hostedEvents.reduce((sum, ev) => {
      const capacity = Math.max(1, ev.capacity ?? 100);
      const remaining = ev.spotsRemaining ?? 0;
      const filled = Math.max(0, capacity - remaining);
      return sum + Math.min(100, (filled / capacity) * 100);
    }, 0);
    return Math.round(totalPct / hostedEvents.length);
  }, [hostedEvents]);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [organizer, setOrganizer] = useState(joinedOrgs[0]?.name ?? "NACOS");
  const [category, setCategory] = useState<EventCategory>("technology");
  const [location, setLocation] = useState("Innovation Center · Main campus");
  const [dateStr, setDateStr] = useState("2026-12-16");
  const [capacityStr, setCapacityStr] = useState("80");
  const [tagline, setTagline] = useState("");

  const handleCreateSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;

    const capacity = Math.max(10, Number(capacityStr) || 80);
    const created = createEvent({
      title: title.trim(),
      tagline:
        tagline.trim() || "Hosted via CampusConnect Organiser workspace for Mountain Top students.",
      description:
        tagline.trim() ||
        "Join fellow students for an interactive campus session organized by student leads.",
      category,
      categoryLabel: CATEGORY_LABELS[category],
      organizer: organizer || joinedOrgs[0]?.name || "NACOS",
      startsAt: `${dateStr}T17:00:00`,
      endsAt: `${dateStr}T19:00:00`,
      location: location.trim() || "Student Union · Main Hall",
      priceLabel: "Free for students",
      capacity,
    });

    toast.success(`"${created.title}" published and sent for admin review.`);
    setTitle("");
    setTagline("");
    setCreateOpen(false);
  };

  return (
    <AppShell student={student} workspace={workspace}>
      <PageHeader
        title="Organiser Workspace"
        description="Manage your club events, attendee capacity, and upcoming campus schedule."
        actions={
          <Button
            type="button"
            size="lg"
            onClick={() => setCreateOpen(true)}
            className="self-start sm:self-auto"
          >
            <Plus />
            Create event
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active hosted events"
          value={hostedEvents.length}
          hint="Published on Discover Events"
          icon={CalendarDays}
        />
        <StatCard
          label="Confirmed attendees"
          value={totalRegisteredSeats}
          hint="Across your active events"
          icon={Ticket}
        />
        <StatCard
          label="Managed clubs"
          value={joinedOrgs.length}
          hint="Organizations you lead or follow"
          icon={Users}
        />
        <StatCard
          label="Avg fill rate (%)"
          value={avgFillRate}
          hint="Percentage of seats reserved"
          icon={Sparkles}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="min-w-0 space-y-6">
          <SectionCard
            title="Upcoming hosted events"
            description="Monitor registration capacity and jump into any public event listing."
            action={<SectionAction to="/events">View public feed</SectionAction>}
          >
            <div className="space-y-3">
              {hostedEvents.map((ev) => {
                const capacity = ev.capacity ?? 100;
                const remaining = ev.spotsRemaining ?? 20;
                const filled = Math.max(0, capacity - remaining);
                const primaryCategory = ev.categories[0];

                return (
                  <article
                    key={ev.id}
                    className="flex flex-col gap-4 rounded-xl border bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3.5">
                      <DateBadge iso={ev.startsAt} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide",
                              categoryTone(primaryCategory),
                            )}
                          >
                            {ev.categoryLabel}
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium",
                              ev.moderationStatus === "pending"
                                ? "bg-tag-arts text-tag-arts-foreground"
                                : ev.moderationStatus === "flagged"
                                  ? "bg-destructive/10 text-destructive"
                                  : "bg-secondary text-brand",
                            )}
                          >
                            {ev.moderationStatus === "pending" ? (
                              <>
                                <Clock className="size-3" />
                                Pending review
                              </>
                            ) : ev.moderationStatus === "flagged" ? (
                              <>
                                <AlertTriangle className="size-3" />
                                Flagged
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="size-3" />
                                Published
                              </>
                            )}
                          </span>
                        </div>
                        <h3 className="mt-1.5 truncate text-base font-bold text-foreground">
                          {ev.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {ev.organizer} · {formatShortDate(ev.startsAt)} ·{" "}
                          {formatTime(ev.startsAt)}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3.5 text-brand" />
                          {ev.location}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-bold text-foreground">
                          {filled} / {capacity}
                        </p>
                        <p className="text-xs text-muted-foreground">seats claimed</p>
                      </div>
                      <Button asChild variant="outline" size="sm">
                        <Link to="/events/$eventId" params={{ eventId: ev.id }}>
                          Manage <ArrowRight />
                        </Link>
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </SectionCard>
        </div>

        <div className="min-w-0 space-y-6">
          <SectionCard
            title="Managed organizations"
            description="Clubs connected to your organiser profile."
            action={<SectionAction to="/organizations">All clubs</SectionAction>}
          >
            {joinedOrgs.length > 0 ? (
              <div className="divide-y">
                {joinedOrgs.map((org) => (
                  <Link
                    key={org.id}
                    to="/organizations"
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:text-brand"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{org.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {org.memberCount} members · {org.officerRole}
                      </p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Join or claim an organization on the Organizations page to host club events.
              </p>
            )}
          </SectionCard>

          <section className="rounded-xl border bg-secondary/60 p-5 shadow-card">
            <h2 className="text-base font-semibold text-foreground">Need to check your passes?</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Switch back to the Student workspace anytime from the top bar or sidebar switcher.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setWorkspaceMode("student")}
              asChild
              className="mt-4"
            >
              <Link to="/">Return to Student overview</Link>
            </Button>
          </section>
        </div>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground">
              Publish campus event
            </DialogTitle>
            <DialogDescription>
              Add a new event directly to the CampusConnect student discovery feed.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="org-event-title">Event title</Label>
              <Input
                id="org-event-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Winter Portfolio Critique"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="org-event-club">Organising club</Label>
                <select
                  id="org-event-club"
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-ring/40"
                >
                  {organizations.map((org) => (
                    <option key={org.id} value={org.name}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="org-event-category">Category</Label>
                <select
                  id="org-event-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EventCategory)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-ring/40"
                >
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="org-event-date">Date</Label>
                <Input
                  id="org-event-date"
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="org-event-capacity">Seat capacity</Label>
                <Input
                  id="org-event-capacity"
                  type="number"
                  min={10}
                  max={1000}
                  value={capacityStr}
                  onChange={(e) => setCapacityStr(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="org-event-location">Campus venue</Label>
              <Input
                id="org-event-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="org-event-tagline">Short tagline</Label>
              <Input
                id="org-event-tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="What should students expect?"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Publish event</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
