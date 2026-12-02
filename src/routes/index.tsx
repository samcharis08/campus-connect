import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Folder, LineChart, Users } from "lucide-react";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/campus/StatCard";
import { SectionAction, SectionCard } from "@/components/campus/SectionCard";
import { NextEventCard } from "@/components/campus/NextEventCard";
import { EventCard } from "@/components/campus/EventCard";
import { MiniCalendar } from "@/components/campus/MiniCalendar";
import { OrganizationRow } from "@/components/campus/OrganizationRow";
import { useCampusState, useDashboardWithCampusState } from "@/context/CampusStateContext";
import { formatShortDate } from "@/lib/format";
import { studentDashboardQuery } from "@/services/dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Student dashboard · CampusConnect" },
      {
        name: "description",
        content: "Your upcoming events, calendar and organizations in one place.",
      },
      { property: "og:title", content: "Student dashboard · CampusConnect" },
      {
        property: "og:description",
        content: "Your upcoming events, calendar and organizations in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(studentDashboardQuery),
  component: StudentDashboardPage,
});

function StudentDashboardPage() {
  const { data } = useSuspenseQuery(studentDashboardQuery);
  const syncedDashboard = useDashboardWithCampusState();
  const { events } = useCampusState();
  const { workspace, recommended } = data;
  const { student, stats, nextEvent, organizations } = syncedDashboard;

  const visibleRecommended = recommended.filter((item) => {
    const live = events.find((ev) => ev.id === item.id);
    return (live?.moderationStatus ?? "approved") !== "flagged";
  });

  return (
    <AppShell student={student} workspace={workspace}>
      <PageHeader
        title={`Welcome back, ${student.firstName}`}
        description="Your next campus moment is just around the corner."
        actions={
          <Button asChild size="lg" className="self-start sm:self-auto">
            <Link to="/events">
              Browse events <ArrowRight />
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Upcoming events"
          value={stats.upcomingEvents}
          hint="Your plans, all in one place"
          icon={CalendarDays}
          to="/tickets"
        />
        <StatCard
          label="Saved events"
          value={stats.savedEvents}
          hint="A little inspiration for later"
          icon={Folder}
          to="/saved"
        />
        <StatCard
          label="My organizations"
          value={stats.organizations}
          hint="Find your kind of community"
          icon={Users}
          to="/organizations"
        />
        <StatCard
          label="Events attended"
          value={stats.eventsAttended}
          hint="Campus moments this semester"
          icon={LineChart}
          to="/tickets"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="min-w-0 space-y-6">
          <SectionCard
            title="Your next event"
            action={<SectionAction to="/tickets">My tickets</SectionAction>}
          >
            {nextEvent ? (
              <NextEventCard
                event={nextEvent}
                whenLabel={
                  nextEvent.startsAt.startsWith("2026-11-28")
                    ? "Tomorrow"
                    : formatShortDate(nextEvent.startsAt)
                }
              />
            ) : (
              <p className="text-sm text-muted-foreground">No upcoming events yet.</p>
            )}
          </SectionCard>
          <SectionCard
            title="Recommended for you"
            description="A few campus moments we think you'll love."
            action={<SectionAction to="/events">Explore all</SectionAction>}
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleRecommended.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </SectionCard>
        </div>
        <div className="min-w-0 space-y-6">
          <MiniCalendar today={data.today} scheduled={data.scheduledDates} />
          <SectionCard
            title="My organizations"
            action={
              <Link
                to="/organizations"
                className="rounded-md bg-muted px-2 py-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                title="View all organizations"
              >
                {String(organizations.length).padStart(2, "0")}
              </Link>
            }
          >
            {organizations.length > 0 ? (
              <div className="-mt-2 divide-y">
                {organizations.map((o) => (
                  <OrganizationRow key={o.id} org={o} />
                ))}
              </div>
            ) : (
              <div className="py-2 text-sm text-muted-foreground">
                <p>No joined organizations yet.</p>
                <Link
                  to="/organizations"
                  className="mt-2 inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                >
                  Explore organizations <ArrowRight className="size-3.5" />
                </Link>
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </AppShell>
  );
}
