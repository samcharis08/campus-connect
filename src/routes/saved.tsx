import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Bookmark } from "lucide-react";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { EventCard } from "@/components/campus/EventCard";
import { Button } from "@/components/ui/button";
import { useCampusState } from "@/context/CampusStateContext";
import { discoverEventsQuery } from "@/services/events";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved Events · CampusConnect" },
      { name: "description", content: "Events you bookmarked for later on CampusConnect." },
      { property: "og:title", content: "Saved Events · CampusConnect" },
      { property: "og:description", content: "Events you bookmarked for later on CampusConnect." },
      { property: "og:type", content: "website" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(discoverEventsQuery),
  component: SavedEventsPage,
});

function SavedEventsPage() {
  const { data } = useSuspenseQuery(discoverEventsQuery);
  const { student, workspace } = data;
  const { events, savedIds, toggleSave } = useCampusState();

  const savedEvents = useMemo(
    () => events.filter((event) => savedIds.has(event.id)),
    [events, savedIds],
  );

  return (
    <AppShell student={student} workspace={workspace}>
      <PageHeader
        title="Saved Events"
        description="Events you bookmarked for later."
        actions={
          <div className="inline-flex items-center gap-2 self-start rounded-xl border bg-card px-4 py-2.5 text-sm shadow-card sm:self-auto">
            <Bookmark className="size-4 fill-current text-brand" />
            <span className="font-medium text-foreground">
              {String(savedEvents.length).padStart(2, "0")} saved
            </span>
          </div>
        }
      />

      {savedEvents.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {savedEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              showCover
              isSaved={savedIds.has(event.id)}
              onToggleSave={toggleSave}
            />
          ))}
        </div>
      ) : (
        <section className="flex flex-col items-center justify-center rounded-xl border bg-card px-6 py-16 text-center shadow-card">
          <div className="flex size-12 items-center justify-center rounded-xl bg-secondary text-brand">
            <Bookmark className="size-6" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">No saved events yet</h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Tap the bookmark icon on any campus event to keep it handy for later.
          </p>
          <Button asChild className="mt-6">
            <Link to="/events">
              Discover events <ArrowRight />
            </Link>
          </Button>
        </section>
      )}
    </AppShell>
  );
}
