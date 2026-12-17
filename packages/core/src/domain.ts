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

/* ---------------------------------------------------------------- team work */

/**
 * The five Sprint Board columns (FR-015). `done` is special: a card reaches it
 * through a merged pull request or a mentor override, never a manual move.
 */
export type BoardColumn = "todo" | "in_progress" | "code_review" | "testing" | "done";

export const BOARD_COLUMN_LABELS: Record<BoardColumn, string> = {
  todo: "To do",
  in_progress: "In progress",
  code_review: "Code review",
  testing: "Testing",
  done: "Done",
};

export const BOARD_COLUMNS: readonly BoardColumn[] = [
  "todo",
  "in_progress",
  "code_review",
  "testing",
  "done",
];

export type WorkItemPriority = "low" | "medium" | "high" | "urgent";

export const PRIORITY_LABELS: Record<WorkItemPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

/** The seven backlog statuses in FR-013. A board column maps onto four of them. */
export type BacklogStatus =
  | "backlog"
  | "in_sprint"
  | "in_progress"
  | "code_review"
  | "testing"
  | "done"
  | "blocked";

export const BACKLOG_STATUS_LABELS: Record<BacklogStatus, string> = {
  backlog: "Backlog",
  in_sprint: "In sprint",
  in_progress: "In progress",
  code_review: "Code review",
  testing: "Testing",
  done: "Done",
  blocked: "Blocked",
};

export type TeamRole =
  | "frontend"
  | "backend"
  | "qa"
  | "devops"
  | "product"
  | "design";

export const TEAM_ROLE_LABELS: Record<TeamRole, string> = {
  frontend: "Frontend developer",
  backend: "Backend developer",
  qa: "QA engineer",
  devops: "DevOps",
  product: "Product owner",
  design: "Designer",
};

export interface TeamMember {
  id: string;
  name: string;
  /** Roles are team-assigned and editable by the mentor (DEC-032). */
  role: TeamRole;
  githubLogin?: string;
}

export interface WorkItem {
  id: string;
  title: string;
  column: BoardColumn;
  priority: WorkItemPriority;
  assigneeId?: string;
  points: number;
  /** Set when a dependency or a blocker report holds the card (FR-016, FR-017). */
  blocked?: boolean;
  blockedBy?: string;
  /** Pull request that carries this task, so the card can show its badge (FR-022). */
  prNumber?: number;
  storyId?: string;
  dueAt?: string;
}

export interface BlockerReport {
  id: string;
  taskId: string;
  reportedById: string;
  description: string;
  impact?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface BacklogTask {
  id: string;
  title: string;
  status: BacklogStatus;
  points?: number;
  assigneeId?: string;
}

export interface BacklogStory {
  id: string;
  title: string;
  status: BacklogStatus;
  points: number;
  tasks: BacklogTask[];
}

export interface BacklogEpic {
  id: string;
  title: string;
  summary: string;
  stories: BacklogStory[];
}

export interface ClientRequirement {
  id: string;
  body: string;
}

/** The simulated client brief the mentor authors for the team (FR-012). */
export interface ClientBrief {
  clientName: string;
  companyName: string;
  brief: string;
  requirements: ClientRequirement[];
}

export interface StandupEntry {
  id: string;
  memberId: string;
  yesterday: string;
  today: string;
  blockers: string;
  submittedAt: string;
  /** Submitted after the team's cut-off; the mentor sees this, students are not blocked (DEC-019). */
  late: boolean;
}

export interface ClientFeedback {
  id: string;
  author: string;
  verdict: "approved" | "partial" | "rejected";
  body: string;
}

export interface SprintReview {
  id: string;
  summary: string;
  reviewedAt: string;
  feedback: ClientFeedback[];
  /** Requests the review pushed back into the backlog (FR-019). */
  newRequests: string[];
}

export type RetroColumn = "went_well" | "went_wrong" | "improvement";

export const RETRO_COLUMN_LABELS: Record<RetroColumn, string> = {
  went_well: "Went well",
  went_wrong: "Went wrong",
  improvement: "Improvement actions",
};

export interface RetroItem {
  id: string;
  column: RetroColumn;
  body: string;
  authorId: string;
  /** Improvement actions carry an owner (FR-020). */
  ownerId?: string;
  carriedOver?: boolean;
}

export type PullRequestState = "open" | "changes_requested" | "merged";

export const PULL_REQUEST_STATE_LABELS: Record<PullRequestState, string> = {
  open: "Open",
  changes_requested: "Changes requested",
  merged: "Merged",
};

export type CheckStatus = "passing" | "failing" | "pending";

export type ReviewDecision = "approved" | "changes_requested" | "pending";

export interface ReviewComment {
  id: string;
  path: string;
  line: number;
  author: string;
  body: string;
}

/** The mentor's review is the authoritative one (FR-023, DEC-014). */
export interface MentorReview {
  reviewer: string;
  decision: ReviewDecision;
  summary: string;
  submittedAt: string;
  comments: ReviewComment[];
}

export type AiFindingSeverity = "info" | "warning" | "blocker";

export interface AiFinding {
  id: string;
  severity: AiFindingSeverity;
  path: string;
  line?: number;
  body: string;
}

/**
 * Advisory only. Runs on demand, on the diff plus static analysis plus CI
 * status, and never executes the student's code (DEC-014, DEC-020).
 */
export interface AiReview {
  status: "idle" | "running" | "ready";
  findings: AiFinding[];
  generatedAt?: string;
}

export interface PullRequest {
  number: number;
  title: string;
  branch: string;
  authorId: string;
  taskId?: string;
  state: PullRequestState;
  checks: CheckStatus;
  commitSha: string;
  additions: number;
  deletions: number;
  diffUrl: string;
  updatedAt: string;
  review?: MentorReview;
  aiReview: AiReview;
}

export interface AiReviewQuota {
  usedToday: number;
  limitPerDay: number;
}

export interface Deliverable {
  id: string;
  fileName: string;
  sizeBytes: number;
  uploadedById: string;
  uploadedAt: string;
  status: "pending_review" | "reviewed";
  reviewedBy?: string;
}

export type ChatMessageKind = "text" | "code" | "file";

export interface ChatMessage {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
  kind: ChatMessageKind;
  mentions?: string[];
}

export interface TeamMeeting {
  id: string;
  title: string;
  kind: MeetingKind;
  startsAt: string;
  durationMinutes: number;
  /** Pasted Google Meet link in V1 (DEC-015). */
  joinUrl?: string;
  notes?: string;
  decisions?: string[];
}

export interface GithubConnection {
  connected: boolean;
  repo: string;
  lastSyncedAt?: string;
}

export interface TeamSprint extends Sprint {
  /** A sprint goal cannot be edited once the sprint is active (FR-014). */
  goalLocked: boolean;
  endsAt: string;
}

export interface TeamWorkspace {
  id: string;
  name: string;
  programTitle: string;
  track: TrackSlug;
  members: TeamMember[];
  sprint: TeamSprint;
  github: GithubConnection;
  clientBrief: ClientBrief;
  board: WorkItem[];
  backlog: BacklogEpic[];
  standups: StandupEntry[];
  sprintReview: SprintReview;
  retro: RetroItem[];
  pullRequests: PullRequest[];
  deliverables: Deliverable[];
  aiReviewQuota: AiReviewQuota;
  chat: ChatMessage[];
  meetings: TeamMeeting[];
  blockers: BlockerReport[];
}

/* --------------------------------------------------------------- mentor work */

export type TeamHealth = "on_track" | "at_risk" | "blocked";

export const TEAM_HEALTH_LABELS: Record<TeamHealth, string> = {
  on_track: "On track",
  at_risk: "At risk",
  blocked: "Blocked",
};

/** Where a mentor's evaluation of one student in a team stands (FR-024, AIR-008). */
export type EvaluationState = "not_started" | "draft" | "signed_off";

export const EVALUATION_STATE_LABELS: Record<EvaluationState, string> = {
  not_started: "Not started",
  draft: "Draft saved",
  signed_off: "Signed off",
};

/** The five criteria a mentor scores a student against (FR-024). */
export const EVALUATION_CRITERIA: readonly string[] = [
  "Technical quality",
  "Delivery and scope",
  "Collaboration",
  "Communication",
  "Ownership",
];

export type EvaluationDecision = "pass" | "needs_work";

export const EVALUATION_DECISION_LABELS: Record<EvaluationDecision, string> = {
  pass: "Ready for the next program",
  needs_work: "Needs another sprint",
};

/** Pastel surfaces carry meaning here, so the palette is part of the contract. */
export type PastelTone = "lilac" | "pink" | "blue" | "yellow";

export interface MentorStudent {
  id: string;
  name: string;
  teamId: string;
  teamName: string;
  track: TrackSlug;
  role: TeamRole;
  /** Tasks this student finished against the tasks they were assigned this sprint. */
  tasksDone: number;
  tasksTotal: number;
  prsMerged: number;
  standupsOnTime: number;
  standupsTotal: number;
  evaluation: EvaluationState;
  /** Averaged criterion score, out of 5, once a draft or sign-off exists. */
  score?: number;
  evaluatedAt?: string;
}

export interface MentorTeam {
  id: string;
  name: string;
  programTitle: string;
  track: TrackSlug;
  sprintName: string;
  sprintGoal: string;
  dayOfSprint: number;
  sprintLengthDays: number;
  memberCount: number;
  openBlockers: number;
  prsAwaitingReview: number;
  health: TeamHealth;
  boardCounts: Record<BoardColumn, number>;
}

/** A board card as the mentor sees it: same task, plus the team it belongs to. */
export interface MentorTask {
  id: string;
  title: string;
  teamId: string;
  teamName: string;
  column: BoardColumn;
  priority: WorkItemPriority;
  points: number;
  assigneeName?: string;
  assigneeRole?: TeamRole;
  label?: string;
  blocked?: boolean;
  prNumber?: number;
  dueAt?: string;
}

export type MentorActivityKind =
  | "pull_request"
  | "review"
  | "blocker"
  | "standup"
  | "evaluation"
  | "meeting";

export const MENTOR_ACTIVITY_LABELS: Record<MentorActivityKind, string> = {
  pull_request: "Pull request",
  review: "Review",
  blocker: "Blocker",
  standup: "Standup",
  evaluation: "Evaluation",
  meeting: "Meeting",
};

export interface MentorActivity {
  id: string;
  kind: MentorActivityKind;
  teamId: string;
  teamName: string;
  actorName: string;
  body: string;
  at: string;
}

export type ReviewQueueKind = "pull_request" | "deliverable" | "blocker";

export const REVIEW_QUEUE_KIND_LABELS: Record<ReviewQueueKind, string> = {
  pull_request: "Code review",
  deliverable: "Deliverable",
  blocker: "Blocker",
};

/** One row of the mentor's action queue (PAGE-MNT-01 queue strip, FR-023). */
export interface ReviewQueueItem {
  id: string;
  kind: ReviewQueueKind;
  teamId: string;
  teamName: string;
  title: string;
  prNumber?: number;
  waitingSince: string;
}

export interface MentorStat {
  id: string;
  label: string;
  value: string;
  delta?: string;
  direction?: "up" | "down" | "flat";
  footnote: string;
  tone: PastelTone;
}

export interface SprintVelocityPoint {
  label: string;
  planned: number;
  completed: number;
}

/** Everything the mentor dashboard renders, from one aggregation call. */
export interface MentorDashboard {
  mentor: { firstName: string; lastName: string; title: string };
  stats: MentorStat[];
  velocity: SprintVelocityPoint[];
  statusBreakdown: Record<BoardColumn, number>;
  teams: MentorTeam[];
  students: MentorStudent[];
  tasks: MentorTask[];
  activity: MentorActivity[];
  reviewQueue: ReviewQueueItem[];
}

/** The tasks screen: the same board, narrowed to one team when asked. */
/** Counts a set of cards by board column, in board order. */
export function countByColumn(tasks: readonly { column: BoardColumn }[]): Record<BoardColumn, number> {
  const counts: Record<BoardColumn, number> = {
    todo: 0,
    in_progress: 0,
    code_review: 0,
    testing: 0,
    done: 0,
  };

  for (const task of tasks) counts[task.column] += 1;
  return counts;
}

export interface MentorTasksView {
  teams: MentorTeam[];
  tasks: MentorTask[];
  statusBreakdown: Record<BoardColumn, number>;
}

export interface StudentEvaluationInput {
  studentId: string;
  teamId: string;
  criteria: EvaluationCriterion[];
  summary: string;
  decision: EvaluationDecision;
}

export interface StudentEvaluationResult {
  studentId: string;
  state: EvaluationState;
  score: number;
  scoreOutOf: number;
  signedOffAt: string;
}
