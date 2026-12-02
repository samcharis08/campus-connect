import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Bookmark,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EventCard } from "@/components/campus/EventCard";
import { DateBadge } from "@/components/campus/DateBadge";
import { categoryTone } from "@/components/campus/CategoryTag";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCampusState } from "@/context/CampusStateContext";
import { getAllCampusEventsWithPersisted } from "@/lib/campus-storage";
import { mockStudentDashboard } from "@/mocks/dashboard";
import { formatShortDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { eventByIdQuery } from "@/services/events";

export const Route = createFileRoute("/events/$eventId")({
  head: ({ params }) => {
    const matched = getAllCampusEventsWithPersisted().find((item) => item.id === params.eventId);
    return {
      meta: [
        {
          title: matched ? `${matched.title} · CampusConnect` : "Event Details · CampusConnect",
        },
        {
          name: "description",
          content:
            matched?.tagline ?? "View campus event details, agenda, and register for a ticket.",
        },
      ],
    };
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(eventByIdQuery(params.eventId)),
  component: EventDetailsPage,
});

function EventDetailsPage() {
  const { eventId } = Route.useParams();
  const { data: loaderEvent } = useSuspenseQuery(eventByIdQuery(eventId));
  const {
    events,
    hasHydrated,
    profile,
    workspaceMode,
    isEventSaved,
    isEventRegistered,
    getTicketForEvent,
    toggleSave,
    registerForEvent,
  } = useCampusState();

  const { student: baseStudent, workspace } = mockStudentDashboard;
  const nameParts = profile.fullName.trim().split(/\s+/).filter(Boolean);
  const student = {
    ...baseStudent,
    firstName: nameParts[0] ?? baseStudent.firstName,
    lastName: nameParts.slice(1).join(" ") || baseStudent.lastName,
    email: profile.email,
    role: workspaceMode,
  };
  const event = events.find((item) => item.id === eventId) ?? loaderEvent;

  const [registerOpen, setRegisterOpen] = useState(false);
  const [organizerOpen, setOrganizerOpen] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);

  const [studentName, setStudentName] = useState(profile.fullName);
  const [matricNumber, setMatricNumber] = useState(baseStudent.matricNumber ?? "MTU/2024/0418");
  const [email, setEmail] = useState(profile.email);
  const [quantity, setQuantity] = useState(1);
  const [seatPreference, setSeatPreference] = useState("General Admission");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setStudentName(profile.fullName);
    setEmail(profile.email);
  }, [profile.fullName, profile.email]);

  if (!event && !hasHydrated) {
    return (
      <AppShell student={student} workspace={workspace}>
        <div className="mb-6">
          <Link
            to="/events"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to events
          </Link>
        </div>
        <section className="rounded-xl border bg-card p-10 text-center shadow-card">
          <p className="text-sm text-muted-foreground">Loading campus event details...</p>
        </section>
      </AppShell>
    );
  }

  if (!event) {
    return (
      <AppShell student={student} workspace={workspace}>
        <div className="mb-6">
          <Link
            to="/events"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to events
          </Link>
        </div>
        <section className="rounded-xl border bg-card p-10 text-center shadow-card">
          <h1 className="text-2xl font-bold text-foreground">Event not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This campus event may have ended or been removed.
          </p>
          <Button asChild className="mt-6">
            <Link to="/events">Browse all events</Link>
          </Button>
        </section>
      </AppShell>
    );
  }

  const saved = isEventSaved(event.id);
  const registered = isEventRegistered(event.id) || Boolean(event.isRegistered);
  const ticket = getTicketForEvent(event.id);
  const primaryCategory = event.categories[0];

  const capacity = event.capacity ?? 120;
  const spotsRemaining = event.spotsRemaining ?? 24;
  const isLimited = !registered && spotsRemaining <= 20;

  const statusBadge = registered
    ? { label: "Registered", tone: "bg-secondary text-brand border-brand/20" }
    : isLimited
      ? { label: "Limited Spots", tone: "bg-tag-arts text-tag-arts-foreground border-transparent" }
      : { label: "Open", tone: "bg-tag-tech text-tag-tech-foreground border-transparent" };

  const relatedEvents = events
    .filter(
      (candidate) =>
        !candidate.isPast &&
        candidate.moderationStatus !== "flagged" &&
        candidate.id !== event.id &&
        candidate.categories.some((cat) => event.categories.includes(cat)),
    )
    .slice(0, 3);

  const handleOpenRegister = () => {
    setFormError(null);
    setRegisterOpen(true);
  };

  const handleConfirmRegistration = (e: FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !matricNumber.trim() || !email.trim()) {
      setFormError("Please confirm your full name, matric number, and university email.");
      return;
    }
    registerForEvent({
      eventId: event.id,
      studentName: studentName.trim(),
      matricNumber: matricNumber.trim(),
      email: email.trim(),
      quantity,
      seatPreference,
    });
    setRegisterOpen(false);
    setTicketOpen(true);
  };

  const organizerInfo = event.organizerPreview ?? {
    name: event.organizer,
    summary: "Recognized campus student organization hosting student-led experiences.",
    membersCount: 150,
    category: event.categoryLabel,
  };

  return (
    <AppShell student={student} workspace={workspace}>
      <div className="mb-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to events
        </Link>
      </div>

      <section className="rounded-xl border bg-card p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={cn(
                "inline-flex items-center rounded-md px-3 py-1 text-xs font-medium uppercase tracking-wide",
                categoryTone(primaryCategory),
              )}
            >
              {event.categoryLabel}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold",
                statusBadge.tone,
              )}
            >
              {registered && <Check className="size-3.5" />}
              {statusBadge.label}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={saved}
            onClick={() => toggleSave(event.id)}
          >
            <Bookmark className={cn("size-4", saved && "fill-current text-brand")} />
            {saved ? "Saved" : "Save event"}
          </Button>
        </div>

        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {event.title}
            </h1>
            {event.tagline && (
              <p className="mt-2.5 max-w-2xl text-base text-muted-foreground">{event.tagline}</p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Hosted by</span>
              <button
                type="button"
                onClick={() => setOrganizerOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border bg-secondary/70 px-3 py-1 font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                <Users className="size-3.5 text-brand" />
                {event.organizer}
                <Info className="size-3.5 text-muted-foreground" />
              </button>
            </div>
          </div>

          <div className="hidden sm:block">
            <DateBadge iso={event.startsAt} />
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3 border-t pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border bg-muted/40 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <CalendarDays className="size-4 text-brand" />
              Date & time
            </div>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {formatShortDate(event.startsAt)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatTime(event.startsAt)} – {formatTime(event.endsAt)}
            </p>
          </div>

          <div className="rounded-xl border bg-muted/40 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <MapPin className="size-4 text-brand" />
              Venue
            </div>
            <p className="mt-2 text-sm font-semibold text-foreground">{event.location}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{workspace.universityName}</p>
          </div>

          <div className="rounded-xl border bg-muted/40 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <Users className="size-4 text-brand" />
              Capacity
            </div>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {spotsRemaining} spots remaining
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">Out of {capacity} total seats</p>
          </div>

          <div className="rounded-xl border bg-muted/40 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <Ticket className="size-4 text-brand" />
              Admission
            </div>
            <p className="mt-2 text-sm font-semibold text-brand">{event.priceLabel}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Digital campus pass included</p>
          </div>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-xl border bg-card p-6 shadow-card">
            <h2 className="text-lg font-semibold text-foreground">About this event</h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/85">
              {event.description ??
                "Join fellow students on campus for an engaging session hosted by your student community."}
            </p>

            {event.highlights && event.highlights.length > 0 && (
              <div className="mt-6 border-t pt-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Sparkles className="size-4 text-brand" />
                  What to expect
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {event.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/85">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {event.agenda && event.agenda.length > 0 && (
            <section className="rounded-xl border bg-card p-6 shadow-card">
              <h2 className="text-lg font-semibold text-foreground">Schedule & agenda</h2>
              <div className="mt-4 divide-y">
                {event.agenda.map((slot) => (
                  <div
                    key={`${slot.time}-${slot.title}`}
                    className="grid grid-cols-1 gap-1.5 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:items-baseline sm:gap-4"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand">
                      <Clock className="size-3.5" />
                      {slot.time}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{slot.title}</p>
                      {slot.speaker && (
                        <p className="mt-0.5 text-xs text-muted-foreground">{slot.speaker}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="min-w-0">
          <div className="rounded-xl border bg-card p-6 shadow-card xl:sticky xl:top-6">
            <p className="text-xs font-medium uppercase tracking-wide text-brand">
              {registered ? "Your spot is confirmed" : "Reserve your seat"}
            </p>
            <div className="mt-2 flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-bold text-foreground">{event.priceLabel}</h2>
              <span className="text-xs text-muted-foreground">{spotsRemaining} left</span>
            </div>

            {registered ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-brand/20 bg-secondary p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <CheckCircle2 className="size-4 text-brand" />
                    Registered ✓
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {ticket
                      ? `Pass ${ticket.ticketCode} · ${ticket.quantity} ${
                          ticket.quantity === 1 ? "seat" : "seats"
                        } (${ticket.seatPreference})`
                      : "Your digital campus pass is ready."}
                  </p>
                </div>

                <Button asChild size="lg" className="w-full">
                  <Link to="/tickets">
                    <Ticket />
                    View ticket
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                <Button size="lg" className="w-full" onClick={handleOpenRegister}>
                  Register for event
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Instant confirmation with your student ID pass
                </p>
              </div>
            )}

            <div className="mt-4 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                aria-pressed={saved}
                onClick={() => toggleSave(event.id)}
              >
                <Bookmark className={cn("size-4", saved && "fill-current text-brand")} />
                {saved ? "Saved to your list" : "Bookmark for later"}
              </Button>
            </div>
          </div>
        </aside>
      </div>

      {relatedEvents.length > 0 && (
        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                More in {event.categoryLabel}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Related campus experiences you might also enjoy.
              </p>
            </div>
            <Link to="/events" className="text-sm font-semibold text-brand hover:underline">
              Browse all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {relatedEvents.map((related) => (
              <EventCard key={related.id} event={related} showCover />
            ))}
          </div>
        </section>
      )}

      <Dialog open={registerOpen} onOpenChange={setRegisterOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground">
              Confirm event registration
            </DialogTitle>
            <DialogDescription>
              Verify your student details to reserve your pass for {event.title}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmRegistration} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reg-name">Student name</Label>
              <Input
                id="reg-name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reg-matric">Matric number</Label>
                <Input
                  id="reg-matric"
                  value={matricNumber}
                  onChange={(e) => setMatricNumber(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-qty">Ticket quantity</Label>
                <select
                  id="reg-qty"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value={1}>1 seat (Student)</option>
                  <option value={2}>2 seats (Student + Guest)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-email">University email</Label>
              <Input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-seat">Seat / check-in preference</Label>
              <select
                id="reg-seat"
                value={seatPreference}
                onChange={(e) => setSeatPreference(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="General Admission">General Admission</option>
                <option value="Front Row / Early Entry">Front Row / Early Entry</option>
                <option value="Accessible Seating">Accessible Seating</option>
              </select>
            </div>

            {formError && <p className="text-xs font-medium text-destructive">{formError}</p>}

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setRegisterOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Confirm registration</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={organizerOpen} onOpenChange={setOrganizerOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground">
              {organizerInfo.name}
            </DialogTitle>
            <DialogDescription>{organizerInfo.category}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-1 text-sm">
            <p className="leading-relaxed text-foreground/85">{organizerInfo.summary}</p>
            <div className="flex items-center justify-between rounded-xl border bg-muted/50 px-4 py-3">
              <span className="text-muted-foreground">Active student members</span>
              <span className="font-semibold text-foreground">{organizerInfo.membersCount}</span>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setOrganizerOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={ticketOpen} onOpenChange={setTicketOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold text-foreground">
              <Ticket className="size-5 text-brand" />
              Campus Ticket Pass
            </DialogTitle>
            <DialogDescription>
              Saved in your CampusConnect passes. Present your QR code anytime from My Tickets.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 rounded-xl border bg-secondary/60 p-4 text-sm">
            <div className="flex items-center justify-between border-b border-brand/15 pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                {ticket?.ticketCode ?? "CC-2026-PASS"}
              </span>
              <span className="rounded-md bg-card px-2 py-0.5 text-xs font-semibold text-brand">
                Confirmed ✓
              </span>
            </div>
            <div>
              <p className="font-semibold text-foreground">{event.title}</p>
              <p className="text-xs text-muted-foreground">
                {formatShortDate(event.startsAt)} · {formatTime(event.startsAt)} · {event.location}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-brand/15 pt-2.5 text-xs">
              <div>
                <p className="text-muted-foreground">Attendee</p>
                <p className="font-medium text-foreground">
                  {ticket?.studentName ?? `${student.firstName} ${student.lastName}`}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Matric no.</p>
                <p className="font-medium text-foreground">
                  {ticket?.matricNumber ?? student.matricNumber}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Quantity</p>
                <p className="font-medium text-foreground">
                  {ticket?.quantity ?? 1} {(ticket?.quantity ?? 1) === 1 ? "seat" : "seats"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Seating</p>
                <p className="font-medium text-foreground">
                  {ticket?.seatPreference ?? "General Admission"}
                </p>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:justify-between">
            <Button asChild variant="outline">
              <Link to="/tickets" onClick={() => setTicketOpen(false)}>
                Go to My Tickets
              </Link>
            </Button>
            <Button onClick={() => setTicketOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
