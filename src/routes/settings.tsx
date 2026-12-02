import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bell, CheckCircle2, Moon, Palette, RotateCcw, Sun, UserRound } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/campus/SectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCampusState } from "@/context/CampusStateContext";
import { cn } from "@/lib/utils";
import { studentDashboardQuery } from "@/services/dashboard";

const LEVEL_OPTIONS = [
  "100 Level (Freshman)",
  "200 Level (Sophomore)",
  "300 Level (Junior)",
  "400 Level (Senior)",
  "Postgraduate",
];

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings · CampusConnect" },
      {
        name: "description",
        content: "Manage your profile, campus preferences, notifications, and appearance.",
      },
      { property: "og:title", content: "Settings · CampusConnect" },
      {
        property: "og:description",
        content: "Manage your profile, campus preferences, notifications, and appearance.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(studentDashboardQuery),
  component: SettingsPage,
});

function SettingsPage() {
  const { data } = useSuspenseQuery(studentDashboardQuery);
  const { student, workspace } = data;
  const {
    theme,
    setTheme,
    profile,
    updateProfile,
    notifications,
    updateNotifications,
    resetDemoData,
  } = useCampusState();

  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [department, setDepartment] = useState(profile.department);
  const [level, setLevel] = useState(profile.level);
  const [profileSavedMessage, setProfileSavedMessage] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile.fullName);
    setEmail(profile.email);
    setDepartment(profile.department);
    setLevel(profile.level);
  }, [profile]);

  const handleSaveProfile = (event: FormEvent) => {
    event.preventDefault();
    if (!fullName.trim() || !email.trim()) return;

    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      department: department.trim() || "Computer Science",
      level,
    });
    const confirmation = "Profile preferences saved.";
    setProfileSavedMessage(confirmation);
    toast.success(confirmation);
  };

  const handleResetDemo = () => {
    resetDemoData();
    const confirmation = "Default campus events, tickets, and club data restored.";
    setResetMessage(confirmation);
    setProfileSavedMessage(null);
    toast.success("Demo data restored to default.");
  };

  return (
    <AppShell student={student} workspace={workspace}>
      <PageHeader
        title="Settings"
        description="Manage your profile, campus preferences, notifications, and appearance."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6">
          <SectionCard
            title="Profile"
            description="Keep your student identity and academic details up to date across passes and registrations."
          >
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="settings-full-name" className="inline-flex items-center gap-1.5">
                    <UserRound className="size-3.5 text-brand" />
                    Full Name
                  </Label>
                  <Input
                    id="settings-full-name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setProfileSavedMessage(null);
                    }}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="settings-email">Student Email</Label>
                  <Input
                    id="settings-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setProfileSavedMessage(null);
                    }}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="settings-department">Department</Label>
                  <Input
                    id="settings-department"
                    value={department}
                    onChange={(e) => {
                      setDepartment(e.target.value);
                      setProfileSavedMessage(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="settings-level">Level / Year</Label>
                  <select
                    id="settings-level"
                    value={level}
                    onChange={(e) => {
                      setLevel(e.target.value);
                      setProfileSavedMessage(null);
                    }}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:ring-2 focus:ring-ring/40"
                  >
                    {LEVEL_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                {profileSavedMessage ? (
                  <p className="inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                    <CheckCircle2 className="size-4" />
                    {profileSavedMessage}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Changes save locally to your browser profile.
                  </p>
                )}

                <Button type="submit">Save changes</Button>
              </div>
            </form>
          </SectionCard>

          <SectionCard
            title="Notifications"
            description="Choose which campus alerts and updates appear in your feed."
          >
            <div className="divide-y">
              <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
                <div className="min-w-0">
                  <Label
                    htmlFor="notif-event-reminders"
                    className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground"
                  >
                    <Bell className="size-4 text-brand" />
                    Event reminders
                  </Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Get reminders 24 hours before your registered campus events start.
                  </p>
                </div>
                <Switch
                  id="notif-event-reminders"
                  aria-label="Event reminders"
                  checked={notifications.eventReminders}
                  onCheckedChange={(checked) => updateNotifications({ eventReminders: checked })}
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <Label
                    htmlFor="notif-ticket-updates"
                    className="cursor-pointer text-sm font-semibold text-foreground"
                  >
                    Ticket & check-in updates
                  </Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Receive confirmation passes, venue changes, and gate check-in notices.
                  </p>
                </div>
                <Switch
                  id="notif-ticket-updates"
                  aria-label="Ticket & check-in updates"
                  checked={notifications.ticketUpdates}
                  onCheckedChange={(checked) => updateNotifications({ ticketUpdates: checked })}
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5 last:pb-0">
                <div className="min-w-0">
                  <Label
                    htmlFor="notif-org-announcements"
                    className="cursor-pointer text-sm font-semibold text-foreground"
                  >
                    New organization announcements
                  </Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Stay notified when joined clubs post new meetups or leadership calls.
                  </p>
                </div>
                <Switch
                  id="notif-org-announcements"
                  aria-label="New organization announcements"
                  checked={notifications.orgAnnouncements}
                  onCheckedChange={(checked) => updateNotifications({ orgAnnouncements: checked })}
                />
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="min-w-0 space-y-6">
          <SectionCard
            title="Appearance"
            description="Switch between the light mint canvas and forest-tinted dark mode."
          >
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Theme mode">
              <button
                type="button"
                role="radio"
                aria-checked={theme === "light"}
                onClick={() => setTheme("light")}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors",
                  theme === "light"
                    ? "border-brand-strong bg-secondary text-foreground ring-1 ring-brand/30"
                    : "border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <div className="flex size-9 items-center justify-center rounded-lg bg-card text-brand shadow-xs">
                  <Sun className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Light mode</p>
                  <p className="text-xs text-muted-foreground">Clean mint & white</p>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={theme === "dark"}
                onClick={() => setTheme("dark")}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors",
                  theme === "dark"
                    ? "border-brand-strong bg-secondary text-foreground ring-1 ring-brand/30"
                    : "border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <div className="flex size-9 items-center justify-center rounded-lg bg-card text-brand shadow-xs">
                  <Moon className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Dark mode</p>
                  <p className="text-xs text-muted-foreground">Deep slate & forest</p>
                </div>
              </button>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Palette className="size-3.5 text-brand" />
              Synced with the quick toggle in the top bar.
            </p>
          </SectionCard>

          <section className="rounded-xl border bg-card p-5 shadow-card">
            <h2 className="text-base font-semibold text-foreground">Demo Data</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Restore the original mock events, ticket passes, and club memberships if you want a
              fresh starting state.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetDemo}
              className="mt-4"
            >
              <RotateCcw className="size-3.5" />
              Reset Demo Data
            </Button>
            {resetMessage && (
              <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-brand">
                <CheckCircle2 className="size-3.5" />
                {resetMessage}
              </p>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
