import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { monthLabel, parseIsoParts } from "@/lib/format";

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
  const t = parseIsoParts(today);
  const [view, setView] = useState({ y: t.y, m: t.m });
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

  return (
    <section className="rounded-xl border bg-card p-5 shadow-card sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">My calendar</h2>
        <Button variant="outline" size="sm" onClick={() => setView({ y: t.y, m: t.m })}>
          Today
        </Button>
      </div>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-semibold">{monthLabel(view.y, view.m)}</p>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="size-8" aria-label="Previous month" onClick={() => shift(-1)}>
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="icon" className="size-8" aria-label="Next month" onClick={() => shift(1)}>
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="pb-2 text-xs text-muted-foreground">{d}</span>
        ))}
        {rows.map(({ date, inMonth }) => {
          const isToday = date === today;
          const hasEvent = scheduled.includes(date);
          return (
            <span key={date} className="flex justify-center">
              <span
                className={cn(
                  "relative flex size-8 items-center justify-center rounded-md",
                  !inMonth && "text-muted-foreground",
                  hasEvent && !isToday && "bg-accent font-semibold",
                  isToday && "bg-brand-strong font-semibold text-brand-strong-foreground",
                )}
              >
                {Number(date.slice(8))}
                {hasEvent && <span className="absolute bottom-0.5 size-1 rounded-full bg-brand" />}
              </span>
            </span>
          );
        })}
      </div>
      <div className="mt-5 flex items-center justify-between border-t pt-4 text-sm">
        <span className="flex items-center gap-2 text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" /> Event scheduled
        </span>
        <button type="button" className="inline-flex items-center gap-1 font-semibold hover:text-brand">
          View calendar <ArrowUpRight className="size-4" />
        </button>
      </div>
    </section>
  );
}
