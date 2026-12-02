import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CampusStateProvider } from "@/context/CampusStateContext";
import { CAMPUS_STORAGE_KEY } from "@/lib/campus-storage";
import { routeTree } from "@/routeTree.gen";

describe("Dark mode, Settings, and Help & Support", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("toggles dark mode in Topbar, syncs with /settings, persists in localStorage, and supports profile & reset actions", async () => {
    const queryClient = new QueryClient();
    const router = createRouter({
      routeTree,
      context: { queryClient },
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    await router.load();

    const firstMount = render(
      <QueryClientProvider client={queryClient}>
        <CampusStateProvider>
          <RouterProvider router={router} />
        </CampusStateProvider>
      </QueryClientProvider>,
    );

    const themeButton = screen.getByRole("button", { name: "Switch to dark mode" });
    fireEvent.click(themeButton);

    await waitFor(() => {
      expect(document.documentElement.classList.contains("dark")).toBe(true);
    });
    expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();

    // Navigate via Sidebar link to /settings
    fireEvent.click(screen.getByRole("link", { name: "Settings" }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/settings");
    });

    expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Dark mode/i })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    // Update profile and notification switch
    const nameInput = screen.getByLabelText(/Full Name/i);
    fireEvent.change(nameInput, { target: { value: "Jordan Taylor" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByText("Profile preferences saved.")).toBeInTheDocument();

    const orgNotifSwitch = screen.getByRole("switch", {
      name: "New organization announcements",
    });
    expect(orgNotifSwitch).toHaveAttribute("aria-checked", "false");
    fireEvent.click(orgNotifSwitch);
    expect(orgNotifSwitch).toHaveAttribute("aria-checked", "true");

    // Verify localStorage saved dark theme, profile, and notification switch
    await waitFor(() => {
      const persisted = JSON.parse(window.localStorage.getItem(CAMPUS_STORAGE_KEY) ?? "{}") as {
        theme?: string;
        profile?: { fullName?: string };
        notifications?: { orgAnnouncements?: boolean };
      };
      expect(persisted.theme).toBe("dark");
      expect(persisted.profile?.fullName).toBe("Jordan Taylor");
      expect(persisted.notifications?.orgAnnouncements).toBe(true);
    });

    // Unmount and remount cleanly to simulate browser reload
    firstMount.unmount();
    document.documentElement.classList.remove("dark");

    const reloadClient = new QueryClient();
    const reloadRouter = createRouter({
      routeTree,
      context: { queryClient: reloadClient },
      history: createMemoryHistory({ initialEntries: ["/settings"] }),
    });
    await reloadRouter.load();

    render(
      <QueryClientProvider client={reloadClient}>
        <CampusStateProvider>
          <RouterProvider router={reloadRouter} />
        </CampusStateProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(document.documentElement.classList.contains("dark")).toBe(true);
    });
    expect(screen.getByLabelText(/Full Name/i)).toHaveValue("Jordan Taylor");

    // Reset Demo Data restores default profile
    fireEvent.click(screen.getByRole("button", { name: "Reset Demo Data" }));
    await waitFor(() => {
      expect(screen.getByLabelText(/Full Name/i)).toHaveValue("Alex Morgan");
    });
  });

  it("navigates to /help, filters FAQs, and submits the support request form", async () => {
    const queryClient = new QueryClient();
    const router = createRouter({
      routeTree,
      context: { queryClient },
      history: createMemoryHistory({ initialEntries: ["/help"] }),
    });
    await router.load();

    render(
      <QueryClientProvider client={queryClient}>
        <CampusStateProvider>
          <RouterProvider router={router} />
        </CampusStateProvider>
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: "Help & Support" })).toBeInTheDocument();

    const searchInput = screen.getByLabelText("Search frequently asked questions");
    fireEvent.change(searchInput, { target: { value: "QR pass" } });
    expect(
      screen.getByText("How do digital QR passes work at campus event check-in?"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("How do I join or leave a student organization?"),
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Subject"), {
      target: { value: "Missing QR pass email" },
    });
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Please resend my pass for Campus Tech Summit." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit support request" }));

    expect(screen.getByText("Support ticket submitted")).toBeInTheDocument();
  });
});
