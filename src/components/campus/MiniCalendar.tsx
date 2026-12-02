import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCampusStateOptional } from "@/context/CampusStateContext";
import { cn } from "@/lib/utils";
import { formatShortDate, formatTime, monthLabel, parseIsoParts } from "@/lib/format";
import { mockCampusEvents } from "@/mocks/events";

interface MiniCalendarProps {
  /** YYYY-MM-DD */
  today: string;
  /** YYYY-MM-DD dates with events */
  scheduled: string[];
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const iso = (y: number, m: number, d: number) => {
  const dt = new Date(Date.UTC(y, m, d));
  return dt.toISOString().slice(0, 10);
};

export function MiniCalendar({ today, scheduled }: MiniCalendarProps) {
  const campusState = useCampusStateOptional();
  const events = campusState?.events ?? mockCampusEvents;
  const tickets = campusState?.tickets;

  const t = parseIsoParts(today);
  const [view, setView] = useState({ y: t.y, m: t.m });
  const [selectedDate, setSelectedDate] = useState(today);

  const registeredEventIds = useMemo(() => {
    if (tickets) {
      return new Set(tickets.map((ticket) => ticket.eventId));
    }
    return new Set(events.filter((ev) => ev.isRegistered).map((ev) => ev.id));
  }, [events, tickets]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, typeof events>();
    for (const ev of events) {
      if (ev.moderationStatus === "flagged") continue;
      const dateKey = ev.startsAt.slice(0, 10);
      const list = map.get(dateKey) ?? [];
      list.push(ev);
      map.set(dateKey, list);
    }
    return map;
  }, [events]);

  const first = new Date(Date.UTC(view.y, view.m, 1)).getUTCDay();
  const cells = Array.from({ length: 42 }, (_, i) => {
    const date = iso(view.y, view.m, i - first + 1);
    return { date, inMonth: Number(date.slice(5, 7)) - 1 === view.m };
  });
  const rows = cells.slice(35).some((c) => c.inMonth) ? cells : cells.slice(0, 35);

  const shift = (n: number) =>
    setView((v) => {
      const d = new Date(Date.UTC(v.y, v.m + n, 1));
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
    });

  const handleJumpToday = () => {
    setView({ y: t.y, m: t.m });
    setSelectedDate(today);
  };

  const handleSelectDate = (date: string, inMonth: boolean) => {
    setSelectedDate(date);
    if (!inMonth) {
      const parts = parseIsoParts(date);
      setView({ y: parts.y, m: parts.m });
    }
  };

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];

  return (
    <section className="rounded-xl border bg-card p-5 shadow-card sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">My calendar</h2>
        <Button variant="outline" size="sm" onClick={handleJumpToday}>
          Today
        </Button>
      </div>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-semibold">{monthLabel(view.y, view.m)}</p>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Previous month"
            onClick={() => shift(-1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Next month"
            onClick={() => shift(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="pb-2 text-xs text-muted-foreground">
            {d}
          </span>
        ))}
        {rows.map(({ date, inMonth }) => {
          const isToday = date === today;
          const isSelected = date === selectedDate;
          const dayEvents = eventsByDate.get(date) ?? [];
          const hasEvent = dayEvents.length > 0 || scheduled.includes(date);
          const hasRegistered = dayEvents.some((ev) => registeredEventIds.has(ev.id));
          return (
            <span key={date} className="flex justify-center">
              <button
                type="button"
                onClick={() => handleSelectDate(date, inMonth)}
                aria-label={`${formatShortDate(date)}${dayEvents.length > 0 ? `, ${dayEvents.length} event${dayEvents.length > 1 ? "s" : ""}` : ""}`}
                aria-pressed={isSelected}
                className={cn(
                  "relative flex size-8 cursor-pointer items-center justify-center rounded-md tabular-nums transition-colors hover:bg-accent",
                  !inMonth && "text-muted-foreground/60",
                  hasEvent && !isToday && "bg-accent font-semibold text-foreground",
                  hasRegistered && !isToday && "bg-secondary text-brand-strong",
                  isToday &&
                    "bg-brand-strong font-semibold text-brand-strong-foreground hover:bg-brand-strong/90",
                  isSelected && !isToday && "ring-2 ring-brand ring-offset-1 ring-offset-card",
                  isSelected && isToday && "ring-2 ring-brand/60 ring-offset-1 ring-offset-card",
                )}
              >
                {Number(date.slice(8))}
                {hasEvent && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-0.5 size-1 rounded-full",
                      isToday
                        ? "bg-brand-strong-foreground"
                        : hasRegistered
                          ? "bg-brand-strong"
                          : "bg-brand",
                    )}
                  />
                )}
              </button>
            </span>
          );
        })}
      </div>

      <div className="mt-4 border-t pt-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">
            {formatShortDate(selectedDate)}
            {selectedDate === today ? " · Today" : ""}
          </span>
          <span className="tabular-nums">
            {selectedDayEvents.length === 1 ? "1 event" : `${selectedDayEvents.length} events`}
          </span>
        </div>

        {selectedDayEvents.length > 0 ? (
          <div className="mt-2.5 space-y-2">
            {selectedDayEvents.map((ev) => {
              const isRegistered = registeredEventIds.has(ev.id);
              return (
                <Link
                  key={ev.id}
                  to="/events/$eventId"
                  params={{ eventId: ev.id }}
                  className="block rounded-lg border bg-background/70 px-3 py-2.5 transition-colors hover:border-brand/40 hover:bg-accent/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-1 text-sm font-semibold text-foreground">{ev.title}</p>
                    {isRegistered && (
                      <span className="shrink-0 text-[11px] font-semibold text-brand">
                        Ticket held
                      </span>
                    )}
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                    <span className="tabular-nums">{formatTime(ev.startsAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="size-3 shrink-0" />
                      {ev.location}
                    </span>
                  </p>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-2.5 flex items-center gap-2.5 rounded-lg bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground">
            <CalendarDays className="size-4 shrink-0 text-muted-foreground/80" />
            <span>No events scheduled for this date</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t pt-3.5 text-sm">
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" /> Event / ticket
        </span>
        <Link
          to="/events"
          className="inline-flex items-center gap-1 text-sm font-semibold text-foreground transition-colors hover:text-brand"
        >
          Browse events <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
