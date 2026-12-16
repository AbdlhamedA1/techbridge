/**
 * Shared domain types. Both apps speak these, so a backend change lands once.
 */

export type Role = "student" | "mentor" | "monitor" | "admin";

export type TrackSlug = "frontend" | "backend" | "cyber-security";

export type ProgramLevel = "foundation" | "intermediate" | "advanced";

export const TRACK_LABELS: Record<TrackSlug, string> = {
  frontend: "Frontend",
  backend: "Backend",
  "cyber-security": "Cyber Security",
};

export const LEVEL_LABELS: Record<ProgramLevel, string> = {
  foundation: "Foundation",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export interface Program {
  id: string;
  title: string;
  track: TrackSlug;
  level: ProgramLevel;
  summary: string;
  durationWeeks: number;
  seatsLeft: number;
  startsAt: string;
  cohortSize: number;
  /** Programs open for applications are the only ones a student can apply to. */
  open: boolean;
}

export type ApplicationStatus = "submitted" | "under_review" | "accepted" | "rejected";

export interface Application {
  id: string;
  programId: string;
  programTitle: string;
  track: TrackSlug;
  status: ApplicationStatus;
  submittedAt: string;
}

export type TaskStatus = "todo" | "in_progress" | "review" | "done";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  dueAt: string;
  points: number;
  assignee?: string;
}

export type MeetingKind = "standup" | "review" | "retro" | "mentor" | "client";

export interface Meeting {
  id: string;
  title: string;
  kind: MeetingKind;
  startsAt: string;
  durationMinutes: number;
  /** Google Meet link, per FR-032. */
  joinUrl?: string;
}

export interface Sprint {
  id: string;
  name: string;
  goal: string;
  dayOfSprint: number;
  sprintLengthDays: number;
  teamName: string;
}

export interface MentorNote {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

export interface StudentProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  track: TrackSlug;
  githubLogin: string | null;
}

export interface StudentOverview {
  profile: StudentProfile;
  sprint: Sprint;
  tasks: Task[];
  meetings: Meeting[];
  mentorNotes: MentorNote[];
  aiSummary: {
    body: string;
    /** Where the assistant's answer came from, per AIR-004/AIR-005. */
    sources: string[];
    generatedAt: string;
  };
}

export interface ProgramFilters {
  track?: TrackSlug | "all";
  level?: ProgramLevel | "all";
  query?: string;
}

export type RoadmapStepKind = "lesson" | "live" | "task" | "review";
export type RoadmapStepStatus = "done" | "current" | "upcoming";

export interface RoadmapStep {
  id: string;
  title: string;
  kind: RoadmapStepKind;
  status: RoadmapStepStatus;
  description: string;
  durationMinutes: number;
  dueAt?: string;
}

export interface Roadmap {
  programId: string;
  programTitle: string;
  track: TrackSlug;
  progressPercent: number;
  steps: RoadmapStep[];
  nextSession?: Meeting;
}

export interface PortfolioItem {
  id: string;
  title: string;
  summary: string;
  programTitle: string;
  repoUrl?: string;
  tags: string[];
  shippedAt: string;
}

export interface Certificate {
  id: string;
  title: string;
  programTitle: string;
  issuedAt: string;
  verificationId: string;
  status: "issued" | "pending";
}

export interface EvaluationCriterion {
  label: string;
  score: number;
  outOf: number;
}

export interface Evaluation {
  id: string;
  reviewer: string;
  reviewerRole: string;
  summary: string;
  createdAt: string;
  criteria: EvaluationCriterion[];
}

export interface StudentPortfolio {
  items: PortfolioItem[];
  certificates: Certificate[];
  evaluations: Evaluation[];
}
