import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  MapPin,
  QrCode,
  Ticket,
  Trash2,
  UserRound,
} from "lucide-react";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { categoryTone } from "@/components/campus/CategoryTag";
import { DateBadge } from "@/components/campus/DateBadge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCampusState } from "@/context/CampusStateContext";
import { formatShortDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { discoverEventsQuery } from "@/services/events";
import type { CampusEvent, TicketPass } from "@/types/campus";

type TicketTab = "upcoming" | "past";

interface TicketWithEvent {
  ticket: TicketPass;
  event: CampusEvent;
  isPast: boolean;
}

export const Route = createFileRoute("/tickets")({
  head: () => ({
    meta: [
      { title: "My Tickets · CampusConnect" },
      {
        name: "description",
        content: "Your passes and registrations for upcoming and past campus events.",
      },
      { property: "og:title", content: "My Tickets · CampusConnect" },
      {
        property: "og:description",
        content: "Your passes and registrations for upcoming and past campus events.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(discoverEventsQuery),
  component: MyTicketsPage,
});

function QrPlaceholder({ code }: { code: string }) {
  // Deterministic 7x7 finder-style SVG matrix derived from the ticket code
  const cells = Array.from({ length: 49 }, (_, idx) => {
    const row = Math.floor(idx / 7);
    const col = idx % 7;
    const isCorner = (row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2);
    const charCode = code.charCodeAt(idx % code.length) || 65;
    const filled = isCorner || ((charCode + idx * 7) % 3 !== 0 && !(row === 3 && col === 3));
    return { idx, row, col, filled };
  });

  return (
    <div className="inline-flex flex-col items-center rounded-xl border bg-card p-4 shadow-xs">
      <svg
        viewBox="0 0 70 70"
        className="size-36 text-brand-strong"
        role="img"
        aria-label={`Digital QR pass for ${code}`}
      >
        {cells.map(
          ({ idx, row, col, filled }) =>
            filled && (
              <rect
                key={idx}
                x={col * 10 + 1}
                y={row * 10 + 1}
                width={8}
                height={8}
                rx={1.5}
                fill="currentColor"
              />
            ),
        )}
      </svg>
      <span className="mt-2 font-mono text-xs font-semibold tracking-wider text-muted-foreground">
        {code}
      </span>
    </div>
  );
}

function MyTicketsPage() {
  const { data } = useSuspenseQuery(discoverEventsQuery);
  const { student, workspace } = data;
  const { events, tickets, cancelRegistration } = useCampusState();

  const [activeTab, setActiveTab] = useState<TicketTab>("upcoming");
  const [selectedPass, setSelectedPass] = useState<TicketWithEvent | null>(null);
  const [cancelTarget, setCancelTarget] = useState<TicketWithEvent | null>(null);

  const enrichedTickets = useMemo<TicketWithEvent[]>(() => {
    return tickets
      .map((ticket) => {
        const event = events.find((e) => e.id === ticket.eventId);
        if (!event) return null;
        const isPast = ticket.status === "attended" || Boolean(event.isPast);
        return { ticket, event, isPast };
      })
      .filter((item): item is TicketWithEvent => item !== null)
      .sort((a, b) => a.event.startsAt.localeCompare(b.event.startsAt));
  }, [tickets, events]);

  const upcomingTickets = useMemo(
    () => enrichedTickets.filter((item) => !item.isPast),
    [enrichedTickets],
  );
  const pastTickets = useMemo(
    () => enrichedTickets.filter((item) => item.isPast),
    [enrichedTickets],
  );

  const visibleTickets = activeTab === "upcoming" ? upcomingTickets : pastTickets;

  return (
    <AppShell student={student} workspace={workspace}>
      <PageHeader
        title="My Tickets"
        description="Your passes and registrations for upcoming and past campus events."
        actions={
          <div className="inline-flex items-center gap-2 self-start rounded-xl border bg-card px-4 py-2.5 text-sm shadow-card sm:self-auto">
            <Ticket className="size-4 text-brand" />
            <span className="font-medium text-foreground">
              {upcomingTickets.length} active {upcomingTickets.length === 1 ? "pass" : "passes"}
            </span>
          </div>
        }
      />

      <div
        role="tablist"
        aria-label="Filter tickets"
        className="mb-6 inline-flex rounded-xl border bg-card p-1 shadow-card"
      >
        {(
          [
            { id: "upcoming", label: "Upcoming", count: upcomingTickets.length },
            { id: "past", label: "Past", count: pastTickets.length },
          ] as const
        ).map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                isSelected
                  ? "bg-brand-strong text-brand-strong-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-xs font-semibold",
                  isSelected
                    ? "bg-card/20 text-brand-strong-foreground"
                    : "bg-muted text-foreground",
                )}
              >
                {String(tab.count).padStart(2, "0")}
              </span>
            </button>
          );
        })}
      </div>

      {visibleTickets.length > 0 ? (
        <div className="space-y-4">
          {visibleTickets.map(({ ticket, event, isPast }) => {
            const primaryCategory = event.categories[0];
            return (
              <article
                key={ticket.id}
                className="flex flex-col gap-5 rounded-xl border bg-card p-5 shadow-card sm:p-6 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <DateBadge iso={event.startsAt} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide",
                          categoryTone(primaryCategory),
                        )}
                      >
                        {event.categoryLabel}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-medium",
                          isPast ? "bg-muted text-muted-foreground" : "bg-secondary text-brand",
                        )}
                      >
                        <CheckCircle2 className="size-3.5" />
                        {isPast ? "Attended" : "Confirmed"}
                      </span>
                      <span className="rounded-md border bg-muted/50 px-2 py-0.5 font-mono text-xs font-medium text-foreground">
                        {ticket.ticketCode}
                      </span>
                    </div>

                    <h2 className="mt-2.5 text-xl font-bold tracking-tight text-foreground">
                      {event.title}
                    </h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">{event.organizer}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-foreground/80">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
                        {formatShortDate(event.startsAt)} · {formatTime(event.startsAt)} –{" "}
                        {formatTime(event.endsAt)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4 shrink-0 text-muted-foreground" />
                        {event.location}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 border-t pt-4 lg:shrink-0 lg:border-t-0 lg:pt-0">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setSelectedPass({ ticket, event, isPast })}
                  >
                    <QrCode />
                    View Pass / QR Code
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/events/$eventId" params={{ eventId: event.id }}>
                      Event Details
                    </Link>
                  </Button>
                  {!isPast && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setCancelTarget({ ticket, event, isPast })}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 />
                      Cancel Registration
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="flex flex-col items-center justify-center rounded-xl border bg-card px-6 py-16 text-center shadow-card">
          <div className="flex size-12 items-center justify-center rounded-xl bg-secondary text-brand">
            <Ticket className="size-6" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            {activeTab === "upcoming" ? "No upcoming tickets yet" : "No past attended tickets yet"}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {activeTab === "upcoming"
              ? "Explore upcoming campus events and reserve your free or student-priced spot."
              : "Your attended events from this semester will appear here after check-in."}
          </p>
          <Button asChild className="mt-6">
            <Link to="/events">
              Browse events <ArrowRight />
            </Link>
          </Button>
        </section>
      )}

      <Dialog open={selectedPass !== null} onOpenChange={(open) => !open && setSelectedPass(null)}>
        {selectedPass && (
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl font-bold text-foreground">
                <Ticket className="size-5 text-brand" />
                Digital Campus Pass
              </DialogTitle>
              <DialogDescription>
                Present this pass at the venue entrance for quick student check-in.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col items-center rounded-xl border bg-secondary/50 p-5">
              <QrPlaceholder code={selectedPass.ticket.ticketCode} />
              <div className="mt-4 w-full space-y-3 border-t border-brand/15 pt-4 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wide text-brand">
                    {selectedPass.event.categoryLabel}
                  </p>
                  <p className="mt-0.5 text-base font-bold text-foreground">
                    {selectedPass.event.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{selectedPass.event.organizer}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">Attendee</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 font-semibold text-foreground">
                      <UserRound className="size-3.5 text-brand" />
                      {selectedPass.ticket.studentName}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Matric no.</p>
                    <p className="mt-0.5 font-semibold text-foreground">
                      {selectedPass.ticket.matricNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Date & time</p>
                    <p className="mt-0.5 font-medium text-foreground">
                      {formatShortDate(selectedPass.event.startsAt)} ·{" "}
                      {formatTime(selectedPass.event.startsAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Admit / Seating</p>
                    <p className="mt-0.5 font-medium text-foreground">
                      {selectedPass.ticket.quantity}{" "}
                      {selectedPass.ticket.quantity === 1 ? "seat" : "seats"} ·{" "}
                      {selectedPass.ticket.seatPreference}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border bg-card px-3 py-2.5 text-xs">
                  <p className="font-semibold text-foreground">Venue check-in</p>
                  <p className="mt-0.5 text-muted-foreground">
                    {selectedPass.event.location} · Doors open 20 minutes prior. Bring your student
                    ID card.
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button onClick={() => setSelectedPass(null)}>Done</Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      <AlertDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => !open && setCancelTarget(null)}
      >
        {cancelTarget && (
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel registration?</AlertDialogTitle>
              <AlertDialogDescription>
                This will release your {cancelTarget.ticket.quantity}{" "}
                {cancelTarget.ticket.quantity === 1 ? "seat" : "seats"} for{" "}
                <span className="font-medium text-foreground">{cancelTarget.event.title}</span> and
                invalidate pass{" "}
                <span className="font-mono text-foreground">{cancelTarget.ticket.ticketCode}</span>.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep ticket</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  cancelRegistration(cancelTarget.event.id);
                  setCancelTarget(null);
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Cancel registration
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>
    </AppShell>
  );
}
