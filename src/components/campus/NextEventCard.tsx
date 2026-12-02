import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/format";
import type { CampusEvent } from "@/types/campus";
import { DateBadge } from "./DateBadge";
import { Eyebrow, StatusPill } from "./CategoryTag";

export function NextEventCard({ event, whenLabel }: { event: CampusEvent; whenLabel: string }) {
  return (
    <div className="rounded-xl bg-secondary p-5 sm:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <Eyebrow>{event.categoryLabel}</Eyebrow>
        {event.isRegistered && <StatusPill>Registered</StatusPill>}
      </div>
      <h3 className="mt-2 text-2xl font-bold tracking-tight text-foreground">{event.title}</h3>
      {event.tagline && <p className="mt-2 text-sm text-muted-foreground">{event.tagline}</p>}
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <DateBadge iso={event.startsAt} />
          <div className="min-w-0">
            <p className="font-semibold text-foreground">
              {whenLabel} · {formatTime(event.startsAt)} – {formatTime(event.endsAt)}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{event.location}</p>
          </div>
        </div>
        <Button asChild size="lg" className="w-full sm:w-auto sm:min-w-32">
          <Link to="/tickets">View ticket</Link>
        </Button>
      </div>
    </div>
  );
}
