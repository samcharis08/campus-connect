import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CampusStateProvider } from "@/context/CampusStateContext";
import { CAMPUS_STORAGE_KEY, loadPersistedCampusState } from "@/lib/campus-storage";
import { routeTree } from "@/routeTree.gen";

async function renderAppAt(initialPath: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });
  await router.load();

  render(
    <QueryClientProvider client={queryClient}>
      <CampusStateProvider>
        <RouterProvider router={router} />
      </CampusStateProvider>
    </QueryClientProvider>,
  );

  return { router };
}

describe("Login, Sign Up, and Topbar Logout flows", () => {
  beforeEach(() => {
    window.localStorage.removeItem(CAMPUS_STORAGE_KEY);
    document.documentElement.classList.remove("dark");
  });

  it("renders /login standalone without AppShell, validates form, supports reset and demo login", async () => {
    const { router } = await renderAppAt("/login");

    expect(
      screen.getByRole("heading", { name: "Welcome back to CampusConnect" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Switch workspace" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "User profile menu" })).not.toBeInTheDocument();

    // Password visibility toggle
    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(passwordInput).toHaveAttribute("type", "text");

    // Dark mode toggle works on standalone auth screen
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    // Client-side validation catches empty submit
    fireEvent.click(screen.getByRole("button", { name: /Sign in/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/valid university email/i);

    // Forgot password flow
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.change(screen.getByLabelText("Reset email"), {
      target: { value: "alex.morgan@mtu.edu.ng" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    await waitFor(() => {
      expect(
        screen.getByText(
          /Password reset instructions have been sent to alex\.morgan@mtu\.edu\.ng/i,
        ),
      ).toBeInTheDocument();
    });

    // Quick Demo Login -> Club Organiser (NACOS) redirects to /organiser
    fireEvent.click(screen.getByRole("button", { name: /Club Organiser \(NACOS\)/i }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/organiser");
    });

    expect(screen.getByRole("heading", { name: "Organiser Workspace" })).toBeInTheDocument();
    const persisted = loadPersistedCampusState();
    expect(persisted?.authSession?.isAuthenticated).toBe(true);
    expect(persisted?.authSession?.user.email).toBe("nacos@mtu.edu.ng");

    // Topbar profile shows signed-in user and Log out clears session and returns to /login
    fireEvent.click(screen.getByRole("button", { name: "User profile menu" }));
    const profileMenu = screen.getByRole("menu", { name: "Account and workspace menu" });
    expect(profileMenu).toHaveTextContent("Club Organiser (NACOS)");
    expect(profileMenu).toHaveTextContent("nacos@mtu.edu.ng");

    fireEvent.click(screen.getByRole("menuitem", { name: /Log out/i }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/login");
    });
    expect(loadPersistedCampusState()?.authSession).toBeNull();
  });

  it("renders /signup standalone, validates passwords, creates session, and syncs profile", async () => {
    const { router } = await renderAppAt("/signup");

    expect(
      screen.getByRole("heading", { name: "Create your CampusConnect account" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Switch workspace" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Full Name"), { target: { value: "Tunde Bakare" } });
    fireEvent.change(screen.getByLabelText("University Email"), {
      target: { value: "tunde.bakare@mtu.edu.ng" },
    });
    fireEvent.change(screen.getByLabelText("Department / Faculty"), {
      target: { value: "Basic & Applied Sciences" },
    });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "campus123" } });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "mismatch123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Create account/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Passwords do not match/i);

    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "campus123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Create account/i }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/");
    });

    expect(screen.getByRole("heading", { name: "Welcome back, Tunde" })).toBeInTheDocument();
    const persisted = loadPersistedCampusState();
    expect(persisted?.authSession?.user.fullName).toBe("Tunde Bakare");
    expect(persisted?.profile?.department).toBe("Basic & Applied Sciences");
  });
});
