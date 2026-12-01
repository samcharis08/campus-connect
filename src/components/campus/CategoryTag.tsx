import { cn } from "@/lib/utils";
import type { EventCategory } from "@/types/campus";

const tone: Record<EventCategory, string> = {
  technology: "bg-tag-tech text-tag-tech-foreground",
  arts: "bg-tag-arts text-tag-arts-foreground",
  wellbeing: "bg-tag-wellbeing text-tag-wellbeing-foreground",
  sports: "bg-tag-tech text-tag-tech-foreground",
  academic: "bg-tag-wellbeing text-tag-wellbeing-foreground",
};

export function categoryTone(category: EventCategory | undefined) {
  return category ? tone[category] : "bg-muted text-muted-foreground";
}

/** Uppercase eyebrow label, e.g. "TECHNOLOGY / INNOVATION". */
export function Eyebrow({ children, className }: { children: string; className?: string }) {
  return (
    <p className={cn("text-xs font-medium uppercase tracking-wide text-brand", className)}>
      {children}
    </p>
  );
}

export function StatusPill({ children }: { children: string }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-md bg-card/70 px-2.5 py-1 text-xs font-medium text-brand">
      {children}
    </span>
  );
}
