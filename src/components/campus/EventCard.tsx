import { Bookmark, CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatShortDate, formatTime } from "@/lib/format";
import type { CampusEvent } from "@/types/campus";
import { categoryTone } from "./CategoryTag";

export function EventCard({ event }: { event: CampusEvent }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-card">
      <div
        className={cn(
          "flex items-center justify-between px-4 py-2.5 text-xs font-medium uppercase tracking-wide",
          categoryTone(event.categories[0]),
        )}
      >
        <span className="truncate">{event.categoryLabel}</span>
        <button type="button" aria-label={`Save ${event.title}`} className="shrink-0 hover:opacity-70">
          <Bookmark className="size-4" />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-semibold text-foreground">{event.title}</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">{event.organizer}</p>
        <ul className="mt-4 space-y-2 text-sm text-foreground/80">
          <li className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
            {formatShortDate(event.startsAt)} · {formatTime(event.startsAt)}
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{event.location}</span>
          </li>
        </ul>
        <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
          <span className="text-sm font-medium text-brand">{event.priceLabel}</span>
          <Button variant="outline" size="sm">View event</Button>
        </div>
      </div>
    </article>
  );
}
