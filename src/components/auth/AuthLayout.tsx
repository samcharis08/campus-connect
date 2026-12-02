import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, Moon, ShieldCheck, Sun, Users } from "lucide-react";
import { useCampusStateOptional } from "@/context/CampusStateContext";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const HIGHLIGHTS = [
  {
    icon: CalendarDays,
    title: "Discover campus moments",
    detail: "Browse verified tech summits, cultural nights, and wellness sessions.",
  },
  {
    icon: Users,
    title: "Connect with clubs & societies",
    detail: "Join NACOS, Chess Club, Press Committee, and campus communities.",
  },
  {
    icon: ShieldCheck,
    title: "Instant QR passes & check-in",
    detail: "Keep all your student tickets and organiser dashboards in sync.",
  },
];

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const campusState = useCampusStateOptional();
  const theme = campusState?.theme ?? "light";

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={() => campusState?.toggleTheme()}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={theme === "dark"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border bg-card text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-foreground"
        >
          {theme === "dark" ? (
            <Sun className="size-4 text-brand" strokeWidth={1.75} />
          ) : (
            <Moon className="size-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,30rem)] lg:justify-between lg:gap-12">
        <aside className="hidden flex-col justify-between rounded-2xl border bg-sidebar p-8 shadow-card lg:flex lg:min-h-[36rem]">
          <div>
            <Link to="/" className="inline-block">
              <p className="text-2xl font-bold tracking-tight text-foreground">
                campusconnect<span className="text-brand">.</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Mountain Top University</p>
            </Link>

            <h2 className="mt-10 text-3xl font-bold tracking-tight text-foreground">
              Your campus, connected in one calm space.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Built for Mountain Top University students, club organisers, and campus
              administrators.
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-brand-strong">
                  <item.icon className="size-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <main className="mx-auto w-full max-w-md lg:max-w-none">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link to="/" className="inline-block">
              <p className="text-2xl font-bold tracking-tight text-foreground">
                campusconnect<span className="text-brand">.</span>
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">Mountain Top University</p>
            </Link>
          </div>

          <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-card sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
