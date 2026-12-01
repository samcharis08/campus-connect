import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { mockStudentDashboard } from "@/mocks/dashboard";
import { initialTicketPasses, mockCampusEvents } from "@/mocks/events";
import type { CampusEvent, TicketPass } from "@/types/campus";

interface RegisterPayload {
  eventId: string;
  studentName: string;
  matricNumber: string;
  email: string;
  quantity: number;
  seatPreference: string;
}

interface CampusStateContextValue {
  events: CampusEvent[];
  savedIds: Set<string>;
  tickets: TicketPass[];
  isEventSaved: (eventId: string) => boolean;
  isEventRegistered: (eventId: string) => boolean;
  getTicketForEvent: (eventId: string) => TicketPass | undefined;
  toggleSave: (eventId: string) => void;
  registerForEvent: (payload: RegisterPayload) => TicketPass;
  savedCountDelta: number;
  registeredCountDelta: number;
}

const CampusStateContext = createContext<CampusStateContextValue | null>(null);

const INITIAL_SAVED_IDS = mockCampusEvents.filter((e) => e.isSaved).map((e) => e.id);
const INITIAL_REGISTERED_COUNT = initialTicketPasses.length;

export function CampusStateProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>(() => mockCampusEvents);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set(INITIAL_SAVED_IDS));
  const [tickets, setTickets] = useState<TicketPass[]>(() => initialTicketPasses);

  const value = useMemo<CampusStateContextValue>(() => {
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
      };

      setTickets((prev) => [...prev, newTicket]);
      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== eventId) return ev;
          const remaining =
            typeof ev.spotsRemaining === "number"
              ? Math.max(0, ev.spotsRemaining - quantity)
              : ev.spotsRemaining;
          return {
            ...ev,
            isRegistered: true,
            ...(typeof remaining === "number" ? { spotsRemaining: remaining } : {}),
          };
        }),
      );

      return newTicket;
    };

    const registeredIds = new Set(tickets.map((t) => t.eventId));

    return {
      events: events.map((ev) => ({
        ...ev,
        isSaved: savedIds.has(ev.id),
        isRegistered: registeredIds.has(ev.id) || Boolean(ev.isRegistered),
      })),
      savedIds,
      tickets,
      isEventSaved: (eventId: string) => savedIds.has(eventId),
      isEventRegistered: (eventId: string) => registeredIds.has(eventId),
      getTicketForEvent: (eventId: string) => tickets.find((t) => t.eventId === eventId),
      toggleSave,
      registerForEvent,
      savedCountDelta: savedIds.size - INITIAL_SAVED_IDS.length,
      registeredCountDelta: tickets.length - INITIAL_REGISTERED_COUNT,
    };
  }, [events, savedIds, tickets]);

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
  return {
    ...mockStudentDashboard,
    stats: {
      ...mockStudentDashboard.stats,
      upcomingEvents: Math.max(
        0,
        mockStudentDashboard.stats.upcomingEvents + ctx.registeredCountDelta,
      ),
      savedEvents: Math.max(0, mockStudentDashboard.stats.savedEvents + ctx.savedCountDelta),
    },
  };
}
