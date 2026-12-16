import type {
  Application,
  Meeting,
  MentorNote,
  Program,
  Roadmap,
  StudentPortfolio,
  StudentProfile,
  Task,
} from "@techbridge/core";

export const demoProfile: StudentProfile = {
  firstName: "Nour",
  lastName: "Hassan",
  email: "nour.hassan@example.com",
  phone: "+20 100 000 0000",
  track: "frontend",
  githubLogin: "nour-h",
};

export const demoTasks: Task[] = [
  {
    id: "T-128",
    title: "Booking form: date and slot picker",
    status: "in_progress",
    dueAt: "2026-12-19T18:00:00.000Z",
    points: 5,
    assignee: "Nour",
  },
  {
    id: "T-131",
    title: "Empty states for the clinic dashboard",
    status: "review",
    dueAt: "2026-12-18T18:00:00.000Z",
    points: 3,
    assignee: "Nour",
  },
  {
    id: "T-133",
    title: "Accessibility pass on the booking flow",
    status: "todo",
    dueAt: "2026-12-21T18:00:00.000Z",
    points: 5,
    assignee: "Nour",
  },
  {
    id: "T-120",
    title: "Design tokens for the client theme",
    status: "done",
    dueAt: "2026-12-14T18:00:00.000Z",
    points: 3,
    assignee: "Nour",
  },
  {
    id: "T-122",
    title: "Wire the appointments API",
    status: "done",
    dueAt: "2026-12-15T18:00:00.000Z",
    points: 5,
    assignee: "Yara",
  },
];

export const demoMeetings: Meeting[] = [
  {
    id: "M-01",
    title: "Daily standup",
    kind: "standup",
    startsAt: "2026-12-17T08:00:00.000Z",
    durationMinutes: 15,
    joinUrl: "https://meet.google.com/techbridge-standup",
  },
  {
    id: "M-02",
    title: "Sprint review with the client",
    kind: "client",
    startsAt: "2026-12-18T14:00:00.000Z",
    durationMinutes: 60,
    joinUrl: "https://meet.google.com/techbridge-review",
  },
  {
    id: "M-03",
    title: "Mentor session",
    kind: "mentor",
    startsAt: "2026-12-19T16:00:00.000Z",
    durationMinutes: 45,
    joinUrl: "https://meet.google.com/techbridge-mentor",
  },
];

export const demoNotes: MentorNote[] = [
  {
    id: "N-01",
    author: "Mariam Adel (mentor)",
    body: "The slot picker is close. Split the validation from the fetching so the tests stay readable, then request review.",
    createdAt: "2026-12-16T19:20:00.000Z",
  },
  {
    id: "N-02",
    author: "Mariam Adel (mentor)",
    body: "Good catch on the keyboard trap in the modal. Add that to the sprint retro notes.",
    createdAt: "2026-12-15T17:05:00.000Z",
  },
];

export const demoPrograms: Program[] = [
  {
    id: "P-FE-01",
    title: "Frontend Foundations",
    track: "frontend",
    level: "foundation",
    summary:
      "React, TypeScript and a design system you build yourself. Ends with a production booking flow shipped to review.",
    durationWeeks: 8,
    seatsLeft: 6,
    startsAt: "2027-01-11T00:00:00.000Z",
    cohortSize: 24,
    open: true,
  },
  {
    id: "P-FE-02",
    title: "Frontend Performance",
    track: "frontend",
    level: "advanced",
    summary:
      "Budgets, profiling and Core Web Vitals on a real product. You will be handed a slow app and a deadline.",
    durationWeeks: 6,
    seatsLeft: 3,
    startsAt: "2027-02-01T00:00:00.000Z",
    cohortSize: 16,
    open: true,
  },
  {
    id: "P-BE-01",
    title: "Backend Foundations",
    track: "backend",
    level: "foundation",
    summary:
      "Domain modelling, REST design, PostgreSQL and tests. The team you join ships an API other teams consume.",
    durationWeeks: 8,
    seatsLeft: 9,
    startsAt: "2027-01-11T00:00:00.000Z",
    cohortSize: 24,
    open: true,
  },
  {
    id: "P-BE-02",
    title: "APIs at Scale",
    track: "backend",
    level: "intermediate",
    summary:
      "Queues, caching and observability. Take an existing service and make it survive a bad Tuesday.",
    durationWeeks: 6,
    seatsLeft: 0,
    startsAt: "2027-02-15T00:00:00.000Z",
    cohortSize: 16,
    open: false,
  },
  {
    id: "P-CS-01",
    title: "Security Foundations",
    track: "cyber-security",
    level: "foundation",
    summary:
      "Threat modelling, OWASP top ten and secure review. You review the other tracks' pull requests as coursework.",
    durationWeeks: 8,
    seatsLeft: 4,
    startsAt: "2027-01-18T00:00:00.000Z",
    cohortSize: 20,
    open: true,
  },
  {
    id: "P-CS-02",
    title: "Applied Threat Modelling",
    track: "cyber-security",
    level: "intermediate",
    summary:
      "Model a real system end to end, then write the incident report nobody wants to write.",
    durationWeeks: 5,
    seatsLeft: 7,
    startsAt: "2027-03-01T00:00:00.000Z",
    cohortSize: 18,
    open: true,
  },
];

export const demoApplications: Application[] = [
  {
    id: "A-01",
    programId: "P-FE-01",
    programTitle: "Frontend Foundations",
    track: "frontend",
    status: "accepted",
    submittedAt: "2026-12-02T10:00:00.000Z",
  },
  {
    id: "A-02",
    programId: "P-FE-02",
    programTitle: "Frontend Performance",
    track: "frontend",
    status: "under_review",
    submittedAt: "2026-12-15T09:30:00.000Z",
  },
];

export const demoRoadmap: Roadmap = {
  programId: "P-FE-01",
  programTitle: "Frontend Foundations",
  track: "frontend",
  progressPercent: 45,
  steps: [
    {
      id: "R-01",
      title: "Foundations: HTML semantics and CSS layout",
      kind: "lesson",
      status: "done",
      description: "Semantic structure, the box model, flexbox and grid. Ends with a static page review.",
      durationMinutes: 180,
    },
    {
      id: "R-02",
      title: "TypeScript for interface work",
      kind: "lesson",
      status: "done",
      description: "Types, generics and narrowing applied to component props and API responses.",
      durationMinutes: 240,
    },
    {
      id: "R-03",
      title: "Design systems and tokens",
      kind: "task",
      status: "done",
      description: "Ship a small token set and three components on top of it.",
      durationMinutes: 300,
      dueAt: "2026-12-14T18:00:00.000Z",
    },
    {
      id: "R-04",
      title: "Live session: reviewing a design system",
      kind: "live",
      status: "current",
      description: "Bring your token set. We review spacing, contrast and naming together.",
      durationMinutes: 90,
      dueAt: "2026-12-18T16:00:00.000Z",
    },
    {
      id: "R-05",
      title: "Data fetching and loading states",
      kind: "lesson",
      status: "current",
      description: "Loading, empty, error and success: the four states every screen owes its user.",
      durationMinutes: 200,
    },
    {
      id: "R-06",
      title: "Sprint 04: booking flow",
      kind: "task",
      status: "current",
      description: "Team project on a real client brief, reviewed through pull requests.",
      durationMinutes: 600,
      dueAt: "2026-12-21T18:00:00.000Z",
    },
    {
      id: "R-07",
      title: "Accessibility review",
      kind: "review",
      status: "upcoming",
      description: "Keyboard paths, focus order and contrast, reviewed by a mentor.",
      durationMinutes: 120,
      dueAt: "2026-12-24T18:00:00.000Z",
    },
    {
      id: "R-08",
      title: "Final project and evaluation",
      kind: "review",
      status: "upcoming",
      description: "Ship the feature, present it, and receive the written evaluation.",
      durationMinutes: 480,
      dueAt: "2027-01-08T18:00:00.000Z",
    },
  ],
  nextSession: {
    id: "M-04",
    title: "Live session: reviewing a design system",
    kind: "review",
    startsAt: "2026-12-18T16:00:00.000Z",
    durationMinutes: 90,
    joinUrl: "https://meet.google.com/techbridge-live",
  },
};

export const demoPortfolio: StudentPortfolio = {
  items: [
    {
      id: "PF-01",
      title: "Clinic booking flow",
      summary:
        "Patient-facing booking with slot selection, reschedule and cancel. Built in a four-person team over two sprints.",
      programTitle: "Frontend Foundations",
      repoUrl: "https://github.com/nour-h/clinic-booking",
      tags: ["React", "TypeScript", "Accessibility"],
      shippedAt: "2026-12-16T18:00:00.000Z",
    },
    {
      id: "PF-02",
      title: "Design token package",
      summary:
        "A token layer with colour, spacing and type scales, consumed by three components and reviewed by a mentor.",
      programTitle: "Frontend Foundations",
      tags: ["Design systems", "CSS"],
      shippedAt: "2026-12-12T18:00:00.000Z",
    },
  ],
  certificates: [
    {
      id: "C-01",
      title: "Frontend Foundations",
      programTitle: "Frontend Foundations",
      issuedAt: "2027-01-15T10:00:00.000Z",
      verificationId: "TB-FE-2027-0148",
      status: "pending",
    },
  ],
  evaluations: [
    {
      id: "E-01",
      reviewer: "Mariam Adel",
      reviewerRole: "Mentor",
      summary:
        "Steady, careful work. Reads the acceptance criteria before writing code and asks for review early rather than at the end of the sprint.",
      createdAt: "2026-12-16T19:30:00.000Z",
      criteria: [
        { label: "Code quality", score: 4, outOf: 5 },
        { label: "Collaboration", score: 5, outOf: 5 },
        { label: "Delivery", score: 4, outOf: 5 },
      ],
    },
  ],
};
