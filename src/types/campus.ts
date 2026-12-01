// Shared frontend types. Keep these aligned with the backend API contract once it exists.

export type EventCategory = "technology" | "arts" | "wellbeing" | "sports" | "academic";

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  role: "student";
}

export interface Workspace {
  id: string;
  universityName: string;
  label: string;
  semester: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  tagline?: string;
  categories: EventCategory[];
  categoryLabel: string;
  organizer: string;
  /** ISO 8601 start / end */
  startsAt: string;
  endsAt: string;
  location: string;
  priceLabel: string;
  isRegistered?: boolean;
  isSaved?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  activity: string;
}

export interface DashboardStats {
  upcomingEvents: number;
  savedEvents: number;
  organizations: number;
  eventsAttended: number;
}

export interface StudentDashboard {
  student: Student;
  workspace: Workspace;
  stats: DashboardStats;
  nextEvent: CampusEvent | null;
  recommended: CampusEvent[];
  organizations: Organization[];
  /** ISO date (YYYY-MM-DD) used as "today" for the calendar */
  today: string;
  /** ISO dates (YYYY-MM-DD) that have an event scheduled */
  scheduledDates: string[];
}
