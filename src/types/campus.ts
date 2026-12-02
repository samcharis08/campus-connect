// Shared frontend types. Keep these aligned with the backend API contract once it exists.

export type EventCategory = "technology" | "arts" | "wellbeing" | "sports" | "academic";
export type WorkspaceMode = "student" | "organiser" | "admin";
export type EventModerationStatus = "approved" | "pending" | "flagged";
export type ThemeMode = "light" | "dark";

export interface StudentProfileSettings {
  fullName: string;
  email: string;
  department: string;
  level: string;
}

export interface NotificationPreferences {
  eventReminders: boolean;
  ticketUpdates: boolean;
  orgAnnouncements: boolean;
}

export interface CampusNotification {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  type: "ticket" | "reminder" | "announcement";
  to: "/tickets" | "/organizations" | "/events/$eventId";
  eventId?: string;
  read: boolean;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  role: WorkspaceMode;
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
  isPast?: boolean;
  moderationStatus?: EventModerationStatus;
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
  status?: "confirmed" | "attended";
}

export interface Organization {
  id: string;
  name: string;
  activity: string;
}

export interface CampusOrganization extends Organization {
  category: EventCategory;
  categoryLabel: string;
  description: string;
  mission: string;
  memberCount: number;
  isJoined: boolean;
  isVerified?: boolean;
  officerName: string;
  officerRole: string;
  email: string;
  meetingSchedule: string;
  location: string;
}

export interface OrganizationsData {
  student: Student;
  workspace: Workspace;
  organizations: CampusOrganization[];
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

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  department: string;
  role: WorkspaceMode;
}

export interface AuthSession {
  isAuthenticated: boolean;
  user: AuthUser;
  rememberMe: boolean;
  signedInAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface SignupPayload {
  fullName: string;
  email: string;
  department: string;
  role: "student" | "organiser";
  password: string;
}

export interface PasswordResetResult {
  email: string;
  message: string;
}
