import { Bookmark, CalendarDays, HelpCircle, LayoutGrid, Settings, Ticket, Users, type LucideIcon } from "lucide-react";

export interface NavEntry {
  label: string;
  icon: LucideIcon;
  /** Route path once the page exists; entries without one render as "coming soon". */
  to?: "/" | "/events";
}

export const primaryNav: NavEntry[] = [
  { label: "Overview", icon: LayoutGrid, to: "/" },
  { label: "Discover events", icon: CalendarDays, to: "/events" },
  { label: "My tickets", icon: Ticket },
  { label: "My organizations", icon: Users },
  { label: "Saved events", icon: Bookmark },
];

export const secondaryNav: NavEntry[] = [
  { label: "Settings", icon: Settings },
  { label: "Help & support", icon: HelpCircle },
];
