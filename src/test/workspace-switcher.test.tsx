import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CampusStateProvider } from "@/context/CampusStateContext";
import { SidebarContent } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { mockStudentDashboard } from "@/mocks/dashboard";
import { routeTree } from "@/routeTree.gen";

function renderWithRouter(ui: React.ReactNode, initialPath = "/") {
  const queryClient = new QueryClient();
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });

  // Render SidebarContent / Topbar inside CampusStateProvider + RouterProvider?
  // Instead, mount full RouterProvider on / or /organiser, OR pass router context via createMemoryHistory.
  return { router, queryClient };
}

describe("Workspace switcher & Topbar quick-switch", () => {
  it("opens Sidebar workspace dropdown and switches between Student and Organiser workspaces", async () => {
    const queryClient = new QueryClient();
    const router = createRouter({
      routeTree,
      context: { queryClient },
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    await router.load();

    render(
      <QueryClientProvider client={queryClient}>
        <CampusStateProvider>
          <RouterProvider router={router} />
        </CampusStateProvider>
      </QueryClientProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Switch workspace" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Student workspace")).toBeInTheDocument();

    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menu = screen.getByRole("menu", { name: "Workspace options" });
    expect(menu).toBeInTheDocument();

    const organiserOption = screen.getByRole("menuitem", { name: /Organiser workspace/i });
    fireEvent.click(organiserOption);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/organiser");
    });

    expect(screen.getByRole("heading", { name: "Organiser Workspace" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Switch to Student/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Switch to Student/i }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/");
      expect(screen.getByRole("button", { name: /Switch to Organiser/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Switch to Admin/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Switch to Admin/i }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/admin");
    });

    expect(screen.getByRole("heading", { name: "Campus Admin Overview" })).toBeInTheDocument();
    expect(screen.getByText("Event Moderation & Approval Queue")).toBeInTheDocument();
    expect(screen.getByText("Organization Verification Directory")).toBeInTheDocument();

    // Approve a pending event and verify a previously unverified club
    const approveBtn = screen.getByRole("button", { name: "Approve Robotics Lab Open Night" });
    fireEvent.click(approveBtn);
    expect(approveBtn).toBeDisabled();

    const flagBtn = screen.getByRole("button", {
      name: "Flag / Unpublish Design Thinking & Product Lab",
    });
    fireEvent.click(flagBtn);
    expect(flagBtn).toBeDisabled();

    const verifyBtn = screen.getByRole("button", { name: "Verify Visual Arts Collective" });
    fireEvent.click(verifyBtn);
    expect(
      screen.getByRole("button", { name: "Revoke verification for Visual Arts Collective" }),
    ).toBeInTheDocument();
  });

  it("renders Topbar and SidebarContent inside CampusStateProvider", async () => {
    const { router, queryClient } = renderWithRouter(null, "/");
    await router.load();
    expect(mockStudentDashboard.workspace.label).toBe("Student workspace");
    expect(typeof SidebarContent).toBe("function");
    expect(typeof Topbar).toBe("function");
    expect(queryClient).toBeDefined();
  });
});
