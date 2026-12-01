import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Bookmark,
  CalendarDays,
  Cpu,
  HeartHandshake,
  MapPin,
  Palette,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCampusStateOptional } from "@/context/CampusStateContext";
import { cn } from "@/lib/utils";
import { dayAndMonth, formatShortDate, formatTime } from "@/lib/format";
import type { CampusEvent, EventCategory } from "@/types/campus";
import { categoryTone } from "./CategoryTag";

const coverIcon: Record<EventCategory, typeof Cpu> = {
  technology: Cpu,
  academic: BookOpen,
  arts: Palette,
  sports: Trophy,
  wellbeing: HeartHandshake,
};

interface EventCardProps {
  event: CampusEvent;
  isSaved?: boolean;
  onToggleSave?: (eventId: string) => void;
  showCover?: boolean;
}

export function EventCard({
  event,
  isSaved,
  onToggleSave,
  showCover = false,
}: EventCardProps) {
  const campusState = useCampusStateOptional();
  const saved = isSaved ?? (campusState ? campusState.isEventSaved(event.id) : Boolean(event.isSaved));
  const handleToggleSave = onToggleSave ?? campusState?.toggleSave;
  const primaryCategory = event.categories[0];
  const CoverIcon = primaryCategory ? coverIcon[primaryCategory] : CalendarDays;
  const { day, month } = dayAndMonth(event.startsAt);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-card transition-colors hover:border-brand/30">
      <div
        className={cn(
          "flex items-center justify-between px-4 py-2.5 text-xs font-medium uppercase tracking-wide",
          categoryTone(primaryCategory),
        )}
      >
        <span className="truncate">{event.categoryLabel}</span>
        <button
          type="button"
          aria-label={saved ? `Remove ${event.title} from saved` : `Save ${event.title}`}
          aria-pressed={saved}
          onClick={() => handleToggleSave?.(event.id)}
          className="shrink-0 cursor-pointer rounded p-0.5 transition-opacity hover:opacity-75"
        >
          <Bookmark className={cn("size-4", saved && "fill-current")} />
        </button>
      </div>

      {showCover && (
        <div
          className={cn(
            "relative flex h-32 items-center justify-between overflow-hidden border-b px-5",
            categoryTone(primaryCategory),
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:14px_14px]"
          />
          <div className="relative flex size-14 items-center justify-center rounded-xl border border-current/15 bg-card/85 shadow-xs">
            <CoverIcon className="size-7" strokeWidth={1.75} />
          </div>
          <div className="relative flex flex-col items-center justify-center rounded-lg border border-current/15 bg-card/90 px-3 py-1.5 text-foreground shadow-xs">
            <span className="text-lg font-bold leading-none">{day}</span>
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {month}
            </span>
          </div>
        </div>
      )}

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
        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
          <span className="text-sm font-medium text-brand">{event.priceLabel}</span>
          <Button asChild variant="outline" size="sm">
            <Link to="/events/$eventId" params={{ eventId: event.id }}>
              View event
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
