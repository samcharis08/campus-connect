import { useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  LifeBuoy,
  Mail,
  MessageSquare,
  Search,
  SearchX,
  Send,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/campus/SectionCard";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { studentDashboardQuery } from "@/services/dashboard";

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const CAMPUS_FAQS: FaqItem[] = [
  {
    id: "faq-qr-passes",
    category: "Tickets",
    question: "How do digital QR passes work at campus event check-in?",
    answer:
      "Every confirmed registration generates a digital ticket pass under My Tickets with a unique CampusConnect code (such as CC-2026-1041). Open 'View Pass / QR Code' before entering the venue so event volunteers can scan your pass alongside your student ID.",
  },
  {
    id: "faq-cancel-registration",
    category: "Tickets",
    question: "Can I cancel a registration if I can no longer attend?",
    answer:
      "Yes. Open My Tickets and select 'Cancel Registration' on any upcoming confirmed ticket. Your reserved seat is immediately released back to the event's remaining capacity so another student can claim it.",
  },
  {
    id: "faq-join-club",
    category: "Organizations",
    question: "How do I join or leave a student organization?",
    answer:
      "Visit My Organizations from the sidebar to browse clubs by category or search by name. Click 'Join club' on any organization card (or inside its details modal) to follow club announcements and surface their upcoming events on your overview.",
  },
  {
    id: "faq-publish-events",
    category: "Organisers",
    question: "How do club leaders publish new campus events?",
    answer:
      "Switch to the Organiser workspace from the sidebar workspace switcher or top bar, then click 'Create event'. Newly submitted events appear immediately in your hosted schedule and enter the University Admin approval queue.",
  },
  {
    id: "faq-admin-moderation",
    category: "Governance",
    question: "What happens when an event is pending review or flagged?",
    answer:
      "University admins review submissions in the Admin workspace. Approved events remain discoverable across the student feed, while flagged events are temporarily unpublished until the organising club updates the listing and receives approval.",
  },
  {
    id: "faq-theme-notifications",
    category: "Preferences",
    question: "How do I enable dark mode or customize event reminders?",
    answer:
      "Use the Sun/Moon toggle in the top navigation bar at any time, or head to Settings to switch between Light and Dark mode, edit your student profile details, and control reminder notifications.",
  },
];

const SUPPORT_CATEGORIES = [
  "Tickets & Check-in",
  "Events & Registration",
  "Clubs & Organizations",
  "Organiser / Admin Access",
  "Account & Preferences",
];

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & Support · CampusConnect" },
      {
        name: "description",
        content: "Find quick answers about CampusConnect tickets, events, and student clubs.",
      },
      { property: "og:title", content: "Help & Support · CampusConnect" },
      {
        property: "og:description",
        content: "Find quick answers about CampusConnect tickets, events, and student clubs.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(studentDashboardQuery),
  component: HelpSupportPage,
});

function HelpSupportPage() {
  const { data } = useSuspenseQuery(studentDashboardQuery);
  const { student, workspace } = data;

  const [faqSearch, setFaqSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState(SUPPORT_CATEGORIES[0]);
  const [message, setMessage] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const query = faqSearch.trim().toLowerCase();
    if (!query) return CAMPUS_FAQS;
    return CAMPUS_FAQS.filter(
      (faq) =>
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.category.toLowerCase().includes(query),
    );
  }, [faqSearch]);

  const handleSubmitSupport = (event: FormEvent) => {
    event.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    const ticketRef = `SUP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(ticketRef);
    setSubject("");
    setMessage("");
    toast.success(`Support request ${ticketRef} sent to CampusConnect Support.`);
  };

  return (
    <AppShell student={student} workspace={workspace}>
      <PageHeader
        title="Help & Support"
        description="Find quick answers about CampusConnect tickets, events, and student clubs."
        actions={
          <div className="inline-flex items-center gap-2 self-start rounded-xl border bg-card px-4 py-2.5 text-sm shadow-card sm:self-auto">
            <LifeBuoy className="size-4 text-brand" />
            <span className="font-medium text-foreground">Student Union Desk · Mon–Fri</span>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">
          <SectionCard
            title="Frequently Asked Questions"
            description="Search common questions across tickets, clubs, and campus event hosting."
          >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex h-10 w-full items-center gap-2.5 rounded-lg bg-muted px-3 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-ring/40 sm:max-w-md">
                <Search className="size-4 shrink-0" />
                <input
                  type="search"
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  placeholder="Search FAQs (e.g. QR pass, cancel, clubs)"
                  aria-label="Search frequently asked questions"
                  className="min-w-0 flex-1 bg-transparent text-foreground outline-hidden placeholder:text-muted-foreground"
                />
                {faqSearch && (
                  <button
                    type="button"
                    onClick={() => setFaqSearch("")}
                    aria-label="Clear FAQ search"
                    className="rounded p-0.5 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </label>
              <span className="text-xs text-muted-foreground">
                Showing {filteredFaqs.length} of {CAMPUS_FAQS.length} topics
              </span>
            </div>

            {filteredFaqs.length > 0 ? (
              <Accordion type="single" collapsible className="divide-y rounded-xl border px-4">
                {filteredFaqs.map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id} className="border-b-0">
                    <AccordionTrigger className="gap-4 py-4 text-left text-sm font-semibold text-foreground hover:no-underline">
                      <span className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
                        <span className="w-fit rounded bg-secondary px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-brand-strong">
                          {faq.category}
                        </span>
                        <span>{faq.question}</span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/30 px-6 py-12 text-center">
                <SearchX className="size-6 text-brand" />
                <p className="mt-3 text-sm font-semibold text-foreground">
                  No FAQ articles match "{faqSearch}"
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try another keyword or send our campus support team a direct message.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => setFaqSearch("")}
                >
                  Clear search
                </Button>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="min-w-0 space-y-6">
          <SectionCard
            title="Contact Campus Support"
            description="Need help with a registration, club role, or check-in pass? Send us a message."
          >
            {submittedRef ? (
              <div className="space-y-4 rounded-xl border border-brand/20 bg-secondary/60 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <CheckCircle2 className="size-4 text-brand" />
                  Support ticket submitted
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Thanks! Your message has been logged under reference{" "}
                  <span className="font-semibold text-foreground">{submittedRef}</span>. The
                  Mountain Top Student Engagement Desk typically responds within 1 campus day.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSubmittedRef(null)}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmitSupport} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="support-subject">Subject</Label>
                  <Input
                    id="support-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Unable to locate my event QR pass"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="support-category">Category</Label>
                  <select
                    id="support-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:ring-2 focus:ring-ring/40"
                  >
                    {SUPPORT_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="support-message">Message</Label>
                  <Textarea
                    id="support-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Include your event name or student club details..."
                    required
                  />
                </div>

                <Button type="submit" className="w-full">
                  <Send className="size-4" />
                  Submit support request
                </Button>
              </form>
            )}
          </SectionCard>

          <section className="rounded-xl border bg-card p-5 shadow-card">
            <h2 className="text-sm font-semibold text-foreground">Campus Help Desk</h2>
            <div className="mt-3 space-y-2.5 text-xs text-muted-foreground">
              <p className="flex items-center gap-2">
                <Mail className="size-4 text-brand" />
                support@campusconnect.mountaintop.edu
              </p>
              <p className="flex items-center gap-2">
                <MessageSquare className="size-4 text-brand" />
                Student Union · Room 104 (9:00 AM – 5:00 PM)
              </p>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
