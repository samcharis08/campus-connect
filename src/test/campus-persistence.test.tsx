import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CampusStateProvider, useCampusState } from "@/context/CampusStateContext";
import { CAMPUS_STORAGE_KEY, loadPersistedCampusState } from "@/lib/campus-storage";
import { routeTree } from "@/routeTree.gen";
import { getEventById } from "@/services/events";

describe("localStorage persistence & newly created event lookup", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists created events, bookmarks, tickets, and joined clubs across remounts and opens /events/$eventId", async () => {
    let createdId = "";

    function SetupHarness() {
      const ctx = useCampusState();
      return (
        <button
          type="button"
          onClick={() => {
            const created = ctx.createEvent({
              title: "Cloud engineering event",
              tagline: "Hands-on cloud infrastructure workshop.",
              description: "Build and deploy cloud-native microservices.",
              category: "technology",
              categoryLabel: "Technology",
              organizer: "NACOS",
              startsAt: "2026-12-16T17:00:00",
              endsAt: "2026-12-16T19:00:00",
              location: "Innovation Center · Main campus",
              priceLabel: "Free for students",
              capacity: 80,
            });
            createdId = created.id;
            ctx.toggleSave(created.id);
            ctx.toggleJoinOrganization("org_css");
            ctx.registerForEvent({
              eventId: created.id,
              studentName: "Alex Morgan",
              matricNumber: "MTU/2024/0418",
              email: "alex.morgan@mountaintop.edu",
              quantity: 2,
              seatPreference: "General Admission",
            });
          }}
        >
          Seed state
        </button>
      );
    }

    const firstRender = render(
      <CampusStateProvider>
        <SetupHarness />
      </CampusStateProvider>,
    );

    await act(async () => {
      screen.getByRole("button", { name: "Seed state" }).click();
    });

    await waitFor(() => {
      const persisted = loadPersistedCampusState();
      expect(persisted?.customEvents?.some((ev) => ev.id === createdId)).toBe(true);
      expect(persisted?.savedIds).toContain(createdId);
      expect(persisted?.joinedOrgIds).toContain("org_css");
      expect(persisted?.tickets?.some((t) => t.eventId === createdId)).toBe(true);
    });

    firstRender.unmount();

    const fetched = await getEventById(createdId);
    expect(fetched?.title).toBe("Cloud engineering event");

    const queryClient = new QueryClient();
    const router = createRouter({
      routeTree,
      context: { queryClient },
      history: createMemoryHistory({ initialEntries: [`/events/${createdId}`] }),
    });
    await router.load();

    render(
      <QueryClientProvider client={queryClient}>
        <CampusStateProvider>
          <RouterProvider router={router} />
        </CampusStateProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Cloud engineering event" })).toBeInTheDocument();
    });
    expect(screen.queryByText("Event not found")).not.toBeInTheDocument();
    expect(screen.getByText("Registered ✓")).toBeInTheDocument();
    expect(screen.getByText("78 spots remaining")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");
  });

  it("falls back safely when localStorage contains malformed JSON", () => {
    window.localStorage.setItem(CAMPUS_STORAGE_KEY, "{not valid json");
    expect(loadPersistedCampusState()).toBeNull();
  });
});
