// Data access layer. Swap the mock return for a real API call here; components stay unchanged.
import { queryOptions } from "@tanstack/react-query";
import { getAllCampusEventsWithPersisted } from "@/lib/campus-storage";
import { mockDiscoverEvents } from "@/mocks/events";
import type { CampusEvent, DiscoverEventsData } from "@/types/campus";

export async function getDiscoverEvents(): Promise<DiscoverEventsData> {
  // TODO(backend): replace with the real endpoint once the API contract is agreed.
  return {
    ...mockDiscoverEvents,
    events: getAllCampusEventsWithPersisted(),
  };
}

export const discoverEventsQuery = queryOptions({
  queryKey: ["discover-events"],
  queryFn: getDiscoverEvents,
});

export async function getEventById(eventId: string): Promise<CampusEvent | null> {
  // TODO(backend): replace with the real endpoint once the API contract is agreed.
  return getAllCampusEventsWithPersisted().find((event) => event.id === eventId) ?? null;
}

export function eventByIdQuery(eventId: string) {
  return queryOptions({
    queryKey: ["event-detail", eventId],
    queryFn: () => getEventById(eventId),
    staleTime: 0,
  });
}
