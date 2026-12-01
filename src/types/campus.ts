// Shared frontend types. Keep these aligned with the backend API contract once it exists.

export type EventCategory = "technology" | "arts" | "wellbeing" | "sports" | "academic";

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  role: "student";
  email?: string;
  matricNumber?: string;
}

export interface Workspace {
  id: string;
  universityName: string;
  label: string;
  semester: string;
}

export interface EventAgendaItem {
  time: string;
  title: string;
  detail?: string;
  speaker?: string;
}

export interface OrganizerPreview {
  name: string;
  summary: string;
  membersCount: number;
  category: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  tagline?: string;
  description?: string;
  categories: EventCategory[];
  categoryLabel: string;
  organizer: string;
  organizerPreview?: OrganizerPreview;
  /** ISO 8601 start / end */
  startsAt: string;
  endsAt: string;
  location: string;
  priceLabel: string;
  capacity?: number;
  spotsRemaining?: number;
  highlights?: string[];
  agenda?: EventAgendaItem[];
  isRegistered?: boolean;
  isSaved?: boolean;
}

export interface TicketPass {
  id: string;
  eventId: string;
  ticketCode: string;
  studentName: string;
  matricNumber: string;
  email: string;
  quantity: number;
  seatPreference: string;
  registeredAt: string;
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

export interface DiscoverEventsData {
  student: Student;
  workspace: Workspace;
  events: CampusEvent[];
}
