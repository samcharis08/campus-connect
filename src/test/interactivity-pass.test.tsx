import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CampusStateProvider } from "@/context/CampusStateContext";
import { CAMPUS_STORAGE_KEY } from "@/lib/campus-storage";
import { routeTree } from "@/routeTree.gen";

async function mountApp(initialPath = "/") {
  const queryClient = new QueryClient();
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });
  await router.load();

  const view = render(
    <QueryClientProvider client={queryClient}>
      <CampusStateProvider>
        <RouterProvider router={router} />
      </CampusStateProvider>
    </QueryClientProvider>,
  );

  return { router, queryClient, ...view };
}

describe("Header & Overview Interactivity Pass", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("supports Cmd/Ctrl+K global search across events and organizations and navigates cleanly", async () => {
    const { router } = await mountApp("/");

    const searchInput = screen.getByPlaceholderText("Search events, clubs, and more");
    fireEvent.keyDown(document, { key: "k", metaKey: true });
    expect(document.activeElement).toBe(searchInput);

    fireEvent.change(searchInput, { target: { value: "NACOS" } });

    const resultsRegion = screen.getByRole("region", { name: "Global search results" });
    expect(within(resultsRegion).getByText("Open Source Hack Night")).toBeInTheDocument();
    expect(within(resultsRegion).getByText("NACOS")).toBeInTheDocument();
    expect(
      within(resultsRegion).getByRole("button", { name: /View all results in Discover Events/i }),
    ).toBeInTheDocument();

    fireEvent.click(within(resultsRegion).getByText("Open Source Hack Night"));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/events/evt_hack_night");
    });

    // Search dropdown should clear and close after selection
    const nextSearchInput = screen.getByPlaceholderText("Search events, clubs, and more");
    expect(nextSearchInput).toHaveValue("");
    expect(screen.queryByRole("region", { name: "Global search results" })).not.toBeInTheDocument();

    // Test organization search navigation
    fireEvent.change(nextSearchInput, { target: { value: "Chess Club" } });
    const orgResults = screen.getByRole("region", { name: "Global search results" });
    fireEvent.click(within(orgResults).getByText("Chess Club"));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/organizations");
    });
  });

  it("opens Notification Bell popover, persists Mark all as read, and opens User Profile menu", async () => {
    const first = await mountApp("/");

    const bellButton = screen.getByRole("button", { name: /Notifications/i });
    expect(bellButton).toHaveAttribute("aria-label", expect.stringContaining("unread"));

    fireEvent.click(bellButton);
    const notifDialog = screen.getByRole("dialog", { name: "Campus notifications" });
    expect(
      within(notifDialog).getByText(/Ticket confirmed: Campus Tech Summit/i),
    ).toBeInTheDocument();

    fireEvent.click(within(notifDialog).getByRole("button", { name: /Mark all as read/i }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
    });

    // Verify persisted in localStorage and restored on remount
    await waitFor(() => {
      const persisted = JSON.parse(window.localStorage.getItem(CAMPUS_STORAGE_KEY) ?? "{}") as {
        readNotificationIds?: string[];
      };
      expect((persisted.readNotificationIds ?? []).length).toBeGreaterThan(0);
    });

    first.unmount();
    const second = await mountApp("/");
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
    });

    // Open User Profile menu and navigate to Settings
    fireEvent.click(screen.getByRole("button", { name: "User profile menu" }));
    const profileMenu = screen.getByRole("menu", { name: "Account and workspace menu" });
    expect(within(profileMenu).getByRole("menuitem", { name: "Settings" })).toBeInTheDocument();
    expect(within(profileMenu).getByRole("menuitem", { name: "My Tickets" })).toBeInTheDocument();
    expect(
      within(profileMenu).getByRole("menuitem", { name: "Help & Support" }),
    ).toBeInTheDocument();

    fireEvent.click(within(profileMenu).getByRole("menuitem", { name: "Settings" }));
    await waitFor(() => {
      expect(second.router.state.location.pathname).toBe("/settings");
    });
  });

  it("renders interactive My calendar date previews and clickable live KPI StatCards", async () => {
    const { router } = await mountApp("/");

    // Today (Nov 27) has no events initially
    expect(screen.getByText("No events scheduled for this date")).toBeInTheDocument();

    // Click Nov 28 (Campus Tech Summit)
    fireEvent.click(screen.getByRole("button", { name: /Sat, Nov 28/i }));
    expect(screen.getByRole("link", { name: /Campus Tech Summit/i })).toBeInTheDocument();

    // Navigate to next month (December 2026) and back via Today
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("December 2026")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(screen.getByText("November 2026")).toBeInTheDocument();

    // Click Saved events KPI StatCard -> navigates to /saved
    const savedCard = screen.getByRole("link", {
      name: /Saved events.*A little inspiration for later/i,
    });
    expect(within(savedCard).getByText("03")).toBeInTheDocument();
    fireEvent.click(savedCard);
    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/saved");
    });
  });
});
