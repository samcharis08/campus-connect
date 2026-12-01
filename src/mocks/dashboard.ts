// Mock data only. Replace by real API responses in src/services — never import this from components.
import type { StudentDashboard } from "@/types/campus";

export const mockStudentDashboard: StudentDashboard = {
  student: {
    id: "stu_1",
    firstName: "Alex",
    lastName: "Morgan",
    role: "student",
    email: "alex.morgan@mountaintop.edu",
    matricNumber: "MTU/2024/0418",
  },
  workspace: {
    id: "ws_1",
    universityName: "Mountain Top University",
    label: "Student workspace",
    semester: "Fall semester 2026",
  },
  stats: { upcomingEvents: 4, savedEvents: 8, organizations: 3, eventsAttended: 12 },
  nextEvent: {
    id: "evt_tech_summit",
    title: "Campus Tech Summit",
    tagline: "Big ideas. Real connections. Your front-row seat to what's next.",
    categories: ["technology"],
    categoryLabel: "Technology / Innovation",
    organizer: "Computer Science Society",
    startsAt: "2026-11-28T10:00:00",
    endsAt: "2026-11-28T16:00:00",
    location: "Innovation Center · Main campus",
    priceLabel: "Free for students",
    isRegistered: true,
  },
  recommended: [
    {
      id: "evt_culture_quad",
      title: "Culture on the Quad",
      categories: ["arts"],
      categoryLabel: "Arts & Culture",
      organizer: "International Students Association",
      startsAt: "2026-11-29T16:00:00",
      endsAt: "2026-11-29T19:00:00",
      location: "Central Quad",
      priceLabel: "Free for students",
    },
    {
      id: "evt_mindful_monday",
      title: "Mindful Monday",
      categories: ["wellbeing"],
      categoryLabel: "Wellbeing",
      organizer: "Student Wellness Collective",
      startsAt: "2026-11-30T08:00:00",
      endsAt: "2026-11-30T09:00:00",
      location: "Wellness Studio",
      priceLabel: "Free for students",
    },
  ],
  organizations: [
    { id: "org_nacos", name: "NACOS", activity: "Next meetup · Tomorrow" },
    { id: "org_chess", name: "Chess Club", activity: "New volunteer opportunity" },
    { id: "org_press", name: "Press Committee", activity: "Photo walk · Dec 3" },
  ],
  today: "2026-11-27",
  scheduledDates: ["2026-11-28", "2026-11-29", "2026-11-30"],
};
