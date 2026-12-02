import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bookmark, Search, SearchX, X } from "lucide-react";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { EventCard } from "@/components/campus/EventCard";
import { Button } from "@/components/ui/button";
import { useCampusState } from "@/context/CampusStateContext";
import { cn } from "@/lib/utils";
import { discoverEventsQuery } from "@/services/events";
import type { EventCategory } from "@/types/campus";

type CategoryFilter = "all" | EventCategory;

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "technology", label: "Technology" },
  { value: "academic", label: "Academic" },
  { value: "arts", label: "Arts & Culture" },
  { value: "sports", label: "Sports" },
  { value: "wellbeing", label: "Wellbeing" },
];

export const Route = createFileRoute("/events/")({
  validateSearch: (search: Record<string, unknown>): { q?: string | undefined } => ({
    q: typeof search["q"] === "string" && search["q"].trim() ? search["q"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Discover Campus Events · CampusConnect" },
      {
        name: "description",
        content:
          "Find your next experience on campus across technology, academic, arts, sports, and wellbeing events.",
      },
      { property: "og:title", content: "Discover Campus Events · CampusConnect" },
      {
        property: "og:description",
        content:
          "Find your next experience on campus across technology, academic, arts, sports, and wellbeing events.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(discoverEventsQuery),
  component: DiscoverEventsPage,
});

function DiscoverEventsPage() {
  const { q } = Route.useSearch();
  const { data } = useSuspenseQuery(discoverEventsQuery);
  const { student, workspace } = data;
  const { events, savedIds, toggleSave } = useCampusState();

  const [searchQuery, setSearchQuery] = useState(q ?? "");
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("all");

  useEffect(() => {
    if (typeof q === "string") {
      setSearchQuery(q);
    }
  }, [q]);

  const upcomingEvents = useMemo(
    () => events.filter((event) => !event.isPast && event.moderationStatus !== "flagged"),
    [events],
  );

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return upcomingEvents.filter((event) => {
      const matchesCategory =
        selectedCategory === "all" || event.categories.includes(selectedCategory);
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        event.title.toLowerCase().includes(query) ||
        event.organizer.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query)
      );
    });
  }, [upcomingEvents, searchQuery, selectedCategory]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
  };

  return (
    <AppShell student={student} workspace={workspace}>
      <PageHeader
        title="Discover Campus Events"
        description="Find your next experience on campus."
        actions={
          <div className="inline-flex items-center gap-2 self-start rounded-xl border bg-card px-4 py-2.5 text-sm shadow-card sm:self-auto">
            <Bookmark className="size-4 text-brand" />
            <span className="font-medium text-foreground">{savedIds.size} saved</span>
          </div>
        }
      />

      <section className="mb-6 rounded-xl border bg-card p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex h-11 w-full items-center gap-3 rounded-lg bg-muted px-3.5 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-ring/40 sm:max-w-md">
              <Search className="size-4 shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by event title, organiser, or location"
                aria-label="Search events by title, organiser, or location"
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
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filteredEvents.length}</span>{" "}
              of {upcomingEvents.length} events
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter events by category"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORY_OPTIONS.map((option) => {
              const isSelected = selectedCategory === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(option.value)}
                  className={cn(
                    "cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
                    isSelected
                      ? "border-brand-strong bg-brand-strong text-brand-strong-foreground"
                      : "border-border bg-background text-foreground hover:bg-accent",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredEvents.map((event) => (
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
            <SearchX className="size-6" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">No matching events found</h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Try adjusting your search keywords or switching back to all campus event categories.
          </p>
          <Button variant="outline" className="mt-6" onClick={resetFilters}>
            Reset filters
          </Button>
        </section>
      )}
    </AppShell>
  );
}
