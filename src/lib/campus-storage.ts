import { mockCampusEvents } from "@/mocks/events";
import type {
  AuthSession,
  CampusEvent,
  EventModerationStatus,
  NotificationPreferences,
  StudentProfileSettings,
  ThemeMode,
  TicketPass,
  WorkspaceMode,
} from "@/types/campus";

export const CAMPUS_STORAGE_KEY = "campusconnect_state_v1";

export interface PersistedCampusState {
  customEvents?: CampusEvent[];
  savedIds?: string[];
  tickets?: TicketPass[];
  joinedOrgIds?: string[];
  workspaceMode?: WorkspaceMode;
  eventStatuses?: Record<string, EventModerationStatus>;
  orgVerifiedMap?: Record<string, boolean>;
  theme?: ThemeMode;
  profile?: StudentProfileSettings;
  notifications?: NotificationPreferences;
  readNotificationIds?: string[];
  authSession?: AuthSession | null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isModerationStatus(value: unknown): value is EventModerationStatus {
  return value === "approved" || value === "pending" || value === "flagged";
}

function parseEventStatusMap(value: unknown): Record<string, EventModerationStatus> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const result: Record<string, EventModerationStatus> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (isModerationStatus(val)) {
      result[key] = val;
    }
  }
  return result;
}

function parseBooleanMap(value: unknown): Record<string, boolean> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const result: Record<string, boolean> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (typeof val === "boolean") {
      result[key] = val;
    }
  }
  return result;
}

function parseProfileSettings(value: unknown): StudentProfileSettings | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const p = value as Partial<StudentProfileSettings>;
  if (
    typeof p.fullName === "string" &&
    typeof p.email === "string" &&
    typeof p.department === "string" &&
    typeof p.level === "string"
  ) {
    return {
      fullName: p.fullName,
      email: p.email,
      department: p.department,
      level: p.level,
    };
  }
  return undefined;
}

function parseNotificationPreferences(value: unknown): NotificationPreferences | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const n = value as Partial<NotificationPreferences>;
  if (
    typeof n.eventReminders === "boolean" &&
    typeof n.ticketUpdates === "boolean" &&
    typeof n.orgAnnouncements === "boolean"
  ) {
    return {
      eventReminders: n.eventReminders,
      ticketUpdates: n.ticketUpdates,
      orgAnnouncements: n.orgAnnouncements,
    };
  }
  return undefined;
}

function isWorkspaceMode(value: unknown): value is WorkspaceMode {
  return value === "student" || value === "organiser" || value === "admin";
}

function parseAuthSession(value: unknown): AuthSession | null | undefined {
  if (value === null) return null;
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const candidate = value as Partial<AuthSession>;
  const user = candidate.user as Partial<AuthSession["user"]> | undefined;
  if (
    typeof candidate.isAuthenticated === "boolean" &&
    typeof candidate.rememberMe === "boolean" &&
    typeof candidate.signedInAt === "string" &&
    user &&
    typeof user === "object" &&
    typeof user.id === "string" &&
    typeof user.fullName === "string" &&
    typeof user.email === "string" &&
    typeof user.department === "string" &&
    isWorkspaceMode(user.role)
  ) {
    return {
      isAuthenticated: candidate.isAuthenticated,
      rememberMe: candidate.rememberMe,
      signedInAt: candidate.signedInAt,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        department: user.department,
        role: user.role,
      },
    };
  }
  return undefined;
}

function isValidEvent(value: unknown): value is CampusEvent {
  if (!value || typeof value !== "object") return false;
  const ev = value as Partial<CampusEvent>;
  return (
    typeof ev.id === "string" &&
    typeof ev.title === "string" &&
    Array.isArray(ev.categories) &&
    typeof ev.categoryLabel === "string" &&
    typeof ev.organizer === "string" &&
    typeof ev.startsAt === "string" &&
    typeof ev.endsAt === "string" &&
    typeof ev.location === "string" &&
    typeof ev.priceLabel === "string"
  );
}

function isValidTicket(value: unknown): value is TicketPass {
  if (!value || typeof value !== "object") return false;
  const t = value as Partial<TicketPass>;
  return (
    typeof t.id === "string" &&
    typeof t.eventId === "string" &&
    typeof t.ticketCode === "string" &&
    typeof t.studentName === "string" &&
    typeof t.matricNumber === "string" &&
    typeof t.email === "string" &&
    typeof t.quantity === "number" &&
    typeof t.seatPreference === "string" &&
    typeof t.registeredAt === "string"
  );
}

export function loadPersistedCampusState(): PersistedCampusState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CAMPUS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Record<keyof PersistedCampusState, unknown>>;
    if (!parsed || typeof parsed !== "object") return null;

    const result: PersistedCampusState = {};
    if (Array.isArray(parsed.customEvents)) {
      result.customEvents = parsed.customEvents.filter(isValidEvent);
    }
    if (isStringArray(parsed.savedIds)) {
      result.savedIds = parsed.savedIds;
    }
    if (Array.isArray(parsed.tickets)) {
      result.tickets = parsed.tickets.filter(isValidTicket);
    }
    if (isStringArray(parsed.joinedOrgIds)) {
      result.joinedOrgIds = parsed.joinedOrgIds;
    }
    if (
      parsed.workspaceMode === "student" ||
      parsed.workspaceMode === "organiser" ||
      parsed.workspaceMode === "admin"
    ) {
      result.workspaceMode = parsed.workspaceMode;
    }
    const parsedStatuses = parseEventStatusMap(parsed.eventStatuses);
    if (parsedStatuses) {
      result.eventStatuses = parsedStatuses;
    }
    const parsedOrgVerified = parseBooleanMap(parsed.orgVerifiedMap);
    if (parsedOrgVerified) {
      result.orgVerifiedMap = parsedOrgVerified;
    }
    if (parsed.theme === "light" || parsed.theme === "dark") {
      result.theme = parsed.theme;
    }
    const parsedProfile = parseProfileSettings(parsed.profile);
    if (parsedProfile) {
      result.profile = parsedProfile;
    }
    const parsedNotifications = parseNotificationPreferences(parsed.notifications);
    if (parsedNotifications) {
      result.notifications = parsedNotifications;
    }
    if (isStringArray(parsed.readNotificationIds)) {
      result.readNotificationIds = parsed.readNotificationIds;
    }
    const parsedAuthSession = parseAuthSession(parsed.authSession);
    if (parsedAuthSession !== undefined) {
      result.authSession = parsedAuthSession;
    }
    return result;
  } catch {
    return null;
  }
}

export function savePersistedCampusState(state: PersistedCampusState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CAMPUS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing write errors.
  }
}

export function getAllCampusEventsWithPersisted(): CampusEvent[] {
  const persisted = loadPersistedCampusState();
  const customEvents = persisted?.customEvents ?? [];
  const statusMap = persisted?.eventStatuses ?? {};
  const merged =
    customEvents.length === 0
      ? mockCampusEvents
      : [
          ...customEvents,
          ...mockCampusEvents.filter((ev) => !customEvents.some((c) => c.id === ev.id)),
        ];

  return merged.map((ev) => ({
    ...ev,
    moderationStatus: statusMap[ev.id] ?? ev.moderationStatus ?? "approved",
  }));
}
