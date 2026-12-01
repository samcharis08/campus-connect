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
import { useDashboardWithCampusState } from "@/context/CampusStateContext";
import { studentDashboardQuery } from "@/services/dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Student dashboard · CampusConnect" },
      { name: "description", content: "Your upcoming events, calendar and organizations in one place." },
      { property: "og:title", content: "Student dashboard · CampusConnect" },
      { property: "og:description", content: "Your upcoming events, calendar and organizations in one place." },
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
  const { student, workspace, nextEvent, recommended, organizations } = data;
  const { stats } = syncedDashboard;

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
        <StatCard label="Upcoming events" value={stats.upcomingEvents} hint="Your plans, all in one place" icon={CalendarDays} />
        <StatCard label="Saved events" value={stats.savedEvents} hint="A little inspiration for later" icon={Folder} />
        <StatCard label="My organizations" value={stats.organizations} hint="Find your kind of community" icon={Users} />
        <StatCard label="Events attended" value={stats.eventsAttended} hint="Campus moments this semester" icon={LineChart} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="min-w-0 space-y-6">
          <SectionCard title="Your next event" action={<SectionAction>My tickets</SectionAction>}>
            {nextEvent ? (
              <NextEventCard event={nextEvent} whenLabel="Tomorrow" />
            ) : (
              <p className="text-sm text-muted-foreground">No upcoming events yet.</p>
            )}
          </SectionCard>
          <SectionCard
            title="Recommended for you"
            description="A few campus moments we think you'll love."
            action={<SectionAction>Explore all</SectionAction>}
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {recommended.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          </SectionCard>
        </div>
        <div className="min-w-0 space-y-6">
          <MiniCalendar today={data.today} scheduled={data.scheduledDates} />
          <SectionCard
            title="My organizations"
            action={
              <span className="rounded-md bg-muted px-2 py-0.5 text-sm text-muted-foreground">
                {String(organizations.length).padStart(2, "0")}
              </span>
            }
          >
            <div className="-mt-2 divide-y">
              {organizations.map((o) => <OrganizationRow key={o.id} org={o} />)}
            </div>
          </SectionCard>
        </div>
      </div>
    </AppShell>
  );
}
