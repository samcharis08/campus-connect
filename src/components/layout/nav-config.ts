import {
  Bookmark,
  CalendarDays,
  HelpCircle,
  LayoutGrid,
  Settings,
  ShieldCheck,
  Ticket,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavEntry {
  label: string;
  icon: LucideIcon;
  /** Route path once the page exists; entries without one render as "coming soon". */
  to?:
    | "/"
    | "/events"
    | "/tickets"
    | "/organizations"
    | "/saved"
    | "/organiser"
    | "/admin"
    | "/settings"
    | "/help";
}

export const primaryNav: NavEntry[] = [
  { label: "Overview", icon: LayoutGrid, to: "/" },
  { label: "Discover events", icon: CalendarDays, to: "/events" },
  { label: "My tickets", icon: Ticket, to: "/tickets" },
  { label: "My organizations", icon: Users, to: "/organizations" },
  { label: "Saved events", icon: Bookmark, to: "/saved" },
];

export const organiserNav: NavEntry[] = [
  { label: "Organiser overview", icon: LayoutGrid, to: "/organiser" },
  { label: "Campus events", icon: CalendarDays, to: "/events" },
  { label: "My organizations", icon: Users, to: "/organizations" },
  { label: "My tickets", icon: Ticket, to: "/tickets" },
  { label: "Saved events", icon: Bookmark, to: "/saved" },
];

export const adminNav: NavEntry[] = [
  { label: "Admin Overview", icon: ShieldCheck, to: "/admin" },
  { label: "All Campus Events", icon: CalendarDays, to: "/events" },
  { label: "All Organizations", icon: Users, to: "/organizations" },
];

export const secondaryNav: NavEntry[] = [
  { label: "Settings", icon: Settings, to: "/settings" },
  { label: "Help & support", icon: HelpCircle, to: "/help" },
];
