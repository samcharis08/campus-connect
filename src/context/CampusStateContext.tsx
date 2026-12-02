import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadPersistedCampusState, savePersistedCampusState } from "@/lib/campus-storage";
import { mockStudentDashboard } from "@/mocks/dashboard";
import { initialTicketPasses, mockCampusEvents } from "@/mocks/events";
import { mockCampusOrganizations } from "@/mocks/organizations";
import type {
  AuthSession,
  CampusEvent,
  CampusNotification,
  CampusOrganization,
  EventCategory,
  EventModerationStatus,
  NotificationPreferences,
  StudentProfileSettings,
  ThemeMode,
  TicketPass,
  Workspace,
  WorkspaceMode,
} from "@/types/campus";

interface RegisterPayload {
  eventId: string;
  studentName: string;
  matricNumber: string;
  email: string;
  quantity: number;
  seatPreference: string;
}

interface CreateEventPayload {
  title: string;
  tagline: string;
  description: string;
  category: EventCategory;
  categoryLabel: string;
  organizer: string;
  startsAt: string;
  endsAt: string;
  location: string;
  priceLabel: string;
  capacity: number;
}

interface CampusStateContextValue {
  hasHydrated: boolean;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  profile: StudentProfileSettings;
  updateProfile: (next: StudentProfileSettings) => void;
  notifications: NotificationPreferences;
  updateNotifications: (next: Partial<NotificationPreferences>) => void;
  campusNotifications: CampusNotification[];
  unreadNotificationCount: number;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
  authSession: AuthSession | null;
  isAuthenticated: boolean;
  signIn: (session: AuthSession) => void;
  signOut: () => void;
  workspaceMode: WorkspaceMode;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  activeWorkspace: Workspace;
  events: CampusEvent[];
  savedIds: Set<string>;
  tickets: TicketPass[];
  organizations: CampusOrganization[];
  joinedOrgIds: Set<string>;
  isEventSaved: (eventId: string) => boolean;
  isEventRegistered: (eventId: string) => boolean;
  isOrgJoined: (orgId: string) => boolean;
  getTicketForEvent: (eventId: string) => TicketPass | undefined;
  toggleSave: (eventId: string) => void;
  toggleJoinOrganization: (orgId: string) => void;
  createEvent: (payload: CreateEventPayload) => CampusEvent;
  setEventModerationStatus: (eventId: string, status: EventModerationStatus) => void;
  toggleOrgVerified: (orgId: string) => void;
  registerForEvent: (payload: RegisterPayload) => TicketPass;
  cancelRegistration: (eventId: string) => void;
  savedCountDelta: number;
  registeredCountDelta: number;
}

const CampusStateContext = createContext<CampusStateContextValue | null>(null);

const INITIAL_SAVED_IDS = mockCampusEvents.filter((e) => e.isSaved).map((e) => e.id);
const INITIAL_JOINED_ORG_IDS = mockCampusOrganizations
  .filter((org) => org.isJoined)
  .map((org) => org.id);
const INITIAL_EVENT_STATUSES: Record<string, EventModerationStatus> = Object.fromEntries(
  mockCampusEvents.map((e) => [e.id, e.moderationStatus ?? "approved"]),
);
const INITIAL_ORG_VERIFIED: Record<string, boolean> = Object.fromEntries(
  mockCampusOrganizations.map((org) => [org.id, org.isVerified ?? true]),
);
const INITIAL_PROFILE: StudentProfileSettings = {
  fullName: `${mockStudentDashboard.student.firstName} ${mockStudentDashboard.student.lastName}`,
  email: mockStudentDashboard.student.email ?? "alex.morgan@mountaintop.edu",
  department: "Computer Science",
  level: "300 Level (Junior)",
};
const INITIAL_NOTIFICATIONS: NotificationPreferences = {
  eventReminders: true,
  ticketUpdates: true,
  orgAnnouncements: false,
};
const INITIAL_UPCOMING_TICKETS_COUNT = initialTicketPasses.filter(
  (t) => t.status !== "attended",
).length;

const INITIAL_TICKET_QTY_BY_EVENT = new Map<string, number>();
for (const ticket of initialTicketPasses) {
  INITIAL_TICKET_QTY_BY_EVENT.set(
    ticket.eventId,
    (INITIAL_TICKET_QTY_BY_EVENT.get(ticket.eventId) ?? 0) + ticket.quantity,
  );
}

const WORKSPACE_LABELS: Record<WorkspaceMode, string> = {
  student: "Student workspace",
  organiser: "Organiser workspace",
  admin: "Admin workspace",
};

export function CampusStateProvider({ children }: { children: ReactNode }) {
  const [hasHydrated, setHasHydrated] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [profile, setProfile] = useState<StudentProfileSettings>(() => INITIAL_PROFILE);
  const [notifications, setNotifications] = useState<NotificationPreferences>(
    () => INITIAL_NOTIFICATIONS,
  );
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>("student");
  const [customEvents, setCustomEvents] = useState<CampusEvent[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set(INITIAL_SAVED_IDS));
  const [tickets, setTickets] = useState<TicketPass[]>(() => initialTicketPasses);
  const [joinedOrgIds, setJoinedOrgIds] = useState<Set<string>>(
    () => new Set(INITIAL_JOINED_ORG_IDS),
  );
  const [eventStatuses, setEventStatuses] = useState<Record<string, EventModerationStatus>>(
    () => INITIAL_EVENT_STATUSES,
  );
  const [orgVerifiedMap, setOrgVerifiedMap] = useState<Record<string, boolean>>(
    () => INITIAL_ORG_VERIFIED,
  );
  const [readNotificationIds, setReadNotificationIds] = useState<Set<string>>(() => new Set());
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);

  // Hydrate persisted state on the client after SSR mount to avoid hydration mismatches.
  useEffect(() => {
    const persisted = loadPersistedCampusState();
    if (persisted) {
      if (persisted.customEvents) {
        setCustomEvents(persisted.customEvents);
      }
      if (persisted.savedIds) {
        setSavedIds(new Set(persisted.savedIds));
      }
      if (persisted.tickets) {
        setTickets(persisted.tickets);
      }
      if (persisted.joinedOrgIds) {
        setJoinedOrgIds(new Set(persisted.joinedOrgIds));
      }
      if (persisted.eventStatuses) {
        setEventStatuses((prev) => ({ ...prev, ...persisted.eventStatuses }));
      }
      if (persisted.orgVerifiedMap) {
        setOrgVerifiedMap((prev) => ({ ...prev, ...persisted.orgVerifiedMap }));
      }
      if (persisted.theme) {
        setTheme(persisted.theme);
      }
      if (persisted.profile) {
        setProfile(persisted.profile);
      }
      if (persisted.notifications) {
        setNotifications(persisted.notifications);
      }
      if (persisted.readNotificationIds) {
        setReadNotificationIds(new Set(persisted.readNotificationIds));
      }
      if (persisted.authSession !== undefined) {
        setAuthSession(persisted.authSession);
      }
      if (
        persisted.workspaceMode &&
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/organiser") &&
        !window.location.pathname.startsWith("/admin")
      ) {
        setWorkspaceMode(persisted.workspaceMode);
      }
    }
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated || typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [hasHydrated, theme]);

  useEffect(() => {
    if (!hasHydrated) return;
    savePersistedCampusState({
      customEvents,
      savedIds: Array.from(savedIds),
      tickets,
      joinedOrgIds: Array.from(joinedOrgIds),
      workspaceMode,
      eventStatuses,
      orgVerifiedMap,
      theme,
      profile,
      notifications,
      readNotificationIds: Array.from(readNotificationIds),
      authSession,
    });
  }, [
    hasHydrated,
    customEvents,
    savedIds,
    tickets,
    joinedOrgIds,
    workspaceMode,
    eventStatuses,
    orgVerifiedMap,
    theme,
    profile,
    notifications,
    readNotificationIds,
    authSession,
  ]);

  const value = useMemo<CampusStateContextValue>(() => {
    const toggleTheme = () => {
      setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    };

    const updateProfile = (next: StudentProfileSettings) => {
      setProfile(next);
    };

    const updateNotifications = (next: Partial<NotificationPreferences>) => {
      setNotifications((prev) => ({ ...prev, ...next }));
    };

    const resetDemoData = () => {
      setCustomEvents([]);
      setSavedIds(new Set(INITIAL_SAVED_IDS));
      setTickets(initialTicketPasses);
      setJoinedOrgIds(new Set(INITIAL_JOINED_ORG_IDS));
      setEventStatuses(INITIAL_EVENT_STATUSES);
      setOrgVerifiedMap(INITIAL_ORG_VERIFIED);
      setProfile(INITIAL_PROFILE);
      setNotifications(INITIAL_NOTIFICATIONS);
      setReadNotificationIds(new Set());
      setAuthSession(null);
      savePersistedCampusState({
        customEvents: [],
        savedIds: INITIAL_SAVED_IDS,
        tickets: initialTicketPasses,
        joinedOrgIds: INITIAL_JOINED_ORG_IDS,
        workspaceMode,
        eventStatuses: INITIAL_EVENT_STATUSES,
        orgVerifiedMap: INITIAL_ORG_VERIFIED,
        theme,
        profile: INITIAL_PROFILE,
        notifications: INITIAL_NOTIFICATIONS,
        readNotificationIds: [],
        authSession: null,
      });
    };

    const signIn = (session: AuthSession) => {
      const nextProfile: StudentProfileSettings = {
        ...profile,
        fullName: session.user.fullName,
        email: session.user.email,
        department: session.user.department,
      };
      setAuthSession(session);
      setProfile(nextProfile);
      setWorkspaceMode(session.user.role);
      savePersistedCampusState({
        customEvents,
        savedIds: Array.from(savedIds),
        tickets,
        joinedOrgIds: Array.from(joinedOrgIds),
        workspaceMode: session.user.role,
        eventStatuses,
        orgVerifiedMap,
        theme,
        profile: nextProfile,
        notifications,
        readNotificationIds: Array.from(readNotificationIds),
        authSession: session,
      });
    };

    const signOut = () => {
      setAuthSession(null);
      savePersistedCampusState({
        customEvents,
        savedIds: Array.from(savedIds),
        tickets,
        joinedOrgIds: Array.from(joinedOrgIds),
        workspaceMode,
        eventStatuses,
        orgVerifiedMap,
        theme,
        profile,
        notifications,
        readNotificationIds: Array.from(readNotificationIds),
        authSession: null,
      });
    };

    const toggleSave = (eventId: string) => {
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (next.has(eventId)) {
          next.delete(eventId);
        } else {
          next.add(eventId);
        }
        return next;
      });
    };

    const toggleJoinOrganization = (orgId: string) => {
      setJoinedOrgIds((prev) => {
        const next = new Set(prev);
        if (next.has(orgId)) {
          next.delete(orgId);
        } else {
          next.add(orgId);
        }
        return next;
      });
    };

    const setEventModerationStatus = (eventId: string, status: EventModerationStatus) => {
      setEventStatuses((prev) => ({
        ...prev,
        [eventId]: status,
      }));
    };

    const toggleOrgVerified = (orgId: string) => {
      setOrgVerifiedMap((prev) => ({
        ...prev,
        [orgId]: !(prev[orgId] ?? true),
      }));
    };

    const createEvent = (payload: CreateEventPayload): CampusEvent => {
      const matchedOrg = mockCampusOrganizations.find((o) => o.name === payload.organizer);
      const newEvent: CampusEvent = {
        id: `evt_org_${Date.now()}`,
        title: payload.title,
        tagline: payload.tagline,
        description: payload.description,
        categories: [payload.category],
        categoryLabel: payload.categoryLabel,
        organizer: payload.organizer,
        organizerPreview: {
          name: payload.organizer,
          summary:
            matchedOrg?.description ??
            "Student-led campus organization hosting workshops and community events.",
          membersCount: matchedOrg?.memberCount ?? 120,
          category: payload.categoryLabel,
        },
        startsAt: payload.startsAt,
        endsAt: payload.endsAt,
        location: payload.location,
        priceLabel: payload.priceLabel,
        capacity: payload.capacity,
        spotsRemaining: payload.capacity,
        moderationStatus: "pending",
        highlights: [
          "Hosted directly via the CampusConnect Organiser workspace",
          "Open to Mountain Top University students with valid ID",
        ],
      };

      const nextStatuses: Record<string, EventModerationStatus> = {
        ...eventStatuses,
        [newEvent.id]: "pending",
      };
      setEventStatuses(nextStatuses);

      setCustomEvents((prev) => {
        const nextCustom = [newEvent, ...prev];
        savePersistedCampusState({
          customEvents: nextCustom,
          savedIds: Array.from(savedIds),
          tickets,
          joinedOrgIds: Array.from(joinedOrgIds),
          workspaceMode,
          eventStatuses: nextStatuses,
          orgVerifiedMap,
          theme,
          profile,
          notifications,
          readNotificationIds: Array.from(readNotificationIds),
          authSession,
        });
        return nextCustom;
      });
      return newEvent;
    };

    const registerForEvent = ({
      eventId,
      studentName,
      matricNumber,
      email,
      quantity,
      seatPreference,
    }: RegisterPayload): TicketPass => {
      const existing = tickets.find((t) => t.eventId === eventId);
      if (existing) return existing;

      const numericSuffix = Math.floor(1000 + Math.random() * 9000);
      const newTicket: TicketPass = {
        id: `tkt_${eventId}_${Date.now()}`,
        eventId,
        ticketCode: `CC-2026-${numericSuffix}`,
        studentName,
        matricNumber,
        email,
        quantity,
        seatPreference,
        registeredAt: new Date().toISOString(),
        status: "confirmed",
      };

      setTickets((prev) => [newTicket, ...prev]);
      return newTicket;
    };

    const cancelRegistration = (eventId: string) => {
      const ticket = tickets.find((t) => t.eventId === eventId);
      if (!ticket || ticket.status === "attended") return;

      setTickets((prev) => prev.filter((t) => t.eventId !== eventId));
    };

    const registeredIds = new Set(tickets.map((t) => t.eventId));
    const upcomingTicketsCount = tickets.filter((t) => t.status !== "attended").length;

    const ticketQtyByEvent = new Map<string, number>();
    for (const ticket of tickets) {
      ticketQtyByEvent.set(
        ticket.eventId,
        (ticketQtyByEvent.get(ticket.eventId) ?? 0) + ticket.quantity,
      );
    }

    const customIds = new Set(customEvents.map((ev) => ev.id));
    const baseEvents = [...customEvents, ...mockCampusEvents.filter((ev) => !customIds.has(ev.id))];

    const organizations = mockCampusOrganizations.map((org) => {
      const currentlyJoined = joinedOrgIds.has(org.id);
      const countDelta = currentlyJoined === org.isJoined ? 0 : currentlyJoined ? 1 : -1;
      const isVerified = orgVerifiedMap[org.id] ?? org.isVerified ?? true;
      return {
        ...org,
        isJoined: currentlyJoined,
        isVerified,
        memberCount: Math.max(0, org.memberCount + countDelta),
      };
    });

    const activeWorkspace: Workspace = {
      ...mockStudentDashboard.workspace,
      label: WORKSPACE_LABELS[workspaceMode],
    };

    const resolvedEvents = baseEvents.map((ev) => {
      const initialQty = INITIAL_TICKET_QTY_BY_EVENT.get(ev.id) ?? 0;
      const currentQty = ticketQtyByEvent.get(ev.id) ?? 0;
      const qtyDelta = currentQty - initialQty;
      const computedSpotsRemaining =
        typeof ev.spotsRemaining === "number"
          ? typeof ev.capacity === "number"
            ? Math.min(ev.capacity, Math.max(0, ev.spotsRemaining - qtyDelta))
            : Math.max(0, ev.spotsRemaining - qtyDelta)
          : ev.spotsRemaining;

      const moderationStatus = eventStatuses[ev.id] ?? ev.moderationStatus ?? "approved";

      return {
        ...ev,
        isSaved: savedIds.has(ev.id),
        isRegistered: registeredIds.has(ev.id),
        moderationStatus,
        ...(typeof computedSpotsRemaining === "number"
          ? { spotsRemaining: computedSpotsRemaining }
          : {}),
      };
    });

    const eventById = new Map(resolvedEvents.map((ev) => [ev.id, ev]));
    const derivedNotifications: CampusNotification[] = [];

    for (const ticket of tickets) {
      if (ticket.status === "attended") continue;
      const ev = eventById.get(ticket.eventId);
      if (!ev) continue;
      const id = `notif_ticket_${ticket.id}`;
      derivedNotifications.push({
        id,
        title: `Ticket confirmed: ${ev.title}`,
        description: `Pass ${ticket.ticketCode} ready for check-in at ${ev.location}.`,
        timeLabel: "Just now",
        type: "ticket",
        to: "/tickets",
        read: readNotificationIds.has(id),
      });
    }

    const reminderEvent =
      resolvedEvents.find(
        (ev) => !ev.isPast && ev.moderationStatus !== "flagged" && !registeredIds.has(ev.id),
      ) ?? resolvedEvents.find((ev) => !ev.isPast && ev.moderationStatus !== "flagged");

    if (reminderEvent) {
      const id = `notif_reminder_${reminderEvent.id}`;
      derivedNotifications.push({
        id,
        title: `Upcoming reminder: ${reminderEvent.title}`,
        description: `${reminderEvent.organizer} · ${reminderEvent.location}.`,
        timeLabel: "2h ago",
        type: "reminder",
        to: "/events/$eventId",
        eventId: reminderEvent.id,
        read: readNotificationIds.has(id),
      });
    }

    const joinedClub = organizations.find((org) => org.isJoined) ?? organizations[0];
    if (joinedClub) {
      const id = `notif_club_${joinedClub.id}`;
      derivedNotifications.push({
        id,
        title: `${joinedClub.name} announcement`,
        description: `${joinedClub.activity} · ${joinedClub.meetingSchedule}.`,
        timeLabel: "Yesterday",
        type: "announcement",
        to: "/organizations",
        read: readNotificationIds.has(id),
      });
    }

    const unreadNotificationCount = derivedNotifications.filter((n) => !n.read).length;

    const markNotificationRead = (notificationId: string) => {
      setReadNotificationIds((prev) => {
        if (prev.has(notificationId)) return prev;
        const next = new Set(prev);
        next.add(notificationId);
        return next;
      });
    };

    const markAllNotificationsRead = () => {
      setReadNotificationIds((prev) => {
        const next = new Set(prev);
        for (const item of derivedNotifications) {
          next.add(item.id);
        }
        return next;
      });
    };

    return {
      hasHydrated,
      theme,
      setTheme,
      toggleTheme,
      profile,
      updateProfile,
      notifications,
      updateNotifications,
      campusNotifications: derivedNotifications,
      unreadNotificationCount,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
      authSession,
      isAuthenticated: Boolean(authSession?.isAuthenticated),
      signIn,
      signOut,
      workspaceMode,
      setWorkspaceMode,
      activeWorkspace,
      events: resolvedEvents,
      savedIds,
      tickets,
      organizations,
      joinedOrgIds,
      isEventSaved: (eventId: string) => savedIds.has(eventId),
      isEventRegistered: (eventId: string) => registeredIds.has(eventId),
      isOrgJoined: (orgId: string) => joinedOrgIds.has(orgId),
      getTicketForEvent: (eventId: string) => tickets.find((t) => t.eventId === eventId),
      toggleSave,
      toggleJoinOrganization,
      createEvent,
      setEventModerationStatus,
      toggleOrgVerified,
      registerForEvent,
      cancelRegistration,
      savedCountDelta: savedIds.size - INITIAL_SAVED_IDS.length,
      registeredCountDelta: upcomingTicketsCount - INITIAL_UPCOMING_TICKETS_COUNT,
    };
  }, [
    hasHydrated,
    theme,
    profile,
    notifications,
    authSession,
    customEvents,
    joinedOrgIds,
    savedIds,
    tickets,
    workspaceMode,
    eventStatuses,
    orgVerifiedMap,
    readNotificationIds,
  ]);

  return <CampusStateContext.Provider value={value}>{children}</CampusStateContext.Provider>;
}

export function useCampusState() {
  const ctx = useContext(CampusStateContext);
  if (!ctx) {
    throw new Error("useCampusState must be used within CampusStateProvider");
  }
  return ctx;
}

export function useCampusStateOptional() {
  return useContext(CampusStateContext);
}

export function useDashboardWithCampusState() {
  const ctx = useCampusStateOptional();
  if (!ctx) {
    return mockStudentDashboard;
  }

  const upcomingRegisteredEvents = ctx.events
    .filter((ev) => !ev.isPast && ctx.isEventRegistered(ev.id))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  const nextRegistered = upcomingRegisteredEvents[0] ?? null;
  const joinedOrganizations = ctx.organizations
    .filter((org) => org.isJoined)
    .map((org) => ({
      id: org.id,
      name: org.name,
      activity: org.activity,
    }));

  const upcomingTicketsCount = ctx.tickets.filter((t) => t.status !== "attended").length;
  const attendedTicketsCount = ctx.tickets.filter((t) => t.status === "attended").length;

  const nameParts = ctx.profile.fullName.trim().split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] ?? mockStudentDashboard.student.firstName;
  const lastName = nameParts.slice(1).join(" ") || mockStudentDashboard.student.lastName;

  return {
    ...mockStudentDashboard,
    student: {
      ...mockStudentDashboard.student,
      firstName,
      lastName,
      email: ctx.profile.email,
      role: ctx.workspaceMode,
    },
    nextEvent: nextRegistered,
    organizations: joinedOrganizations,
    stats: {
      upcomingEvents: upcomingTicketsCount,
      savedEvents: ctx.savedIds.size,
      organizations: joinedOrganizations.length,
      eventsAttended: attendedTicketsCount,
    },
  };
}
