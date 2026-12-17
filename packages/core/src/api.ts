import type {
  AiReview,
  Application,
  BlockerReport,
  BoardColumn,
  ChatMessage,
  ChatMessageKind,
  MentorDashboard,
  MentorTasksView,
  Program,
  ProgramFilters,
  Roadmap,
  StandupEntry,
  StudentEvaluationInput,
  StudentEvaluationResult,
  StudentOverview,
  StudentPortfolio,
  StudentProfile,
  TeamWorkspace,
  WorkItem,
  WorkItemPriority,
} from "./domain";

export interface RegisterInput {
  role: "student" | "mentor" | "monitor";
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  track?: string;
  cvFile?: File;
}

export interface RegisterResult {
  /** Students are created unverified; staff roles also need admin approval. */
  status: "verification_sent" | "pending_approval";
  email: string;
}

export interface LoginInput {
  identifier: string;
  password: string;
}

export interface LoginResult {
  /** Where the server says this account may go. Never chosen by the client. */
  redirectTo: string;
}

export type VerificationOutcome = "verified" | "expired" | "invalid";

export interface AuthApi {
  register(input: RegisterInput): Promise<RegisterResult>;
  login(input: LoginInput): Promise<LoginResult>;
  resendVerification(email: string): Promise<void>;
  verifyEmail(token: string): Promise<VerificationOutcome>;
}

export interface ProgramsApi {
  list(filters: ProgramFilters): Promise<Program[]>;
  myApplications(): Promise<Application[]>;
  apply(programId: string): Promise<Application>;
}

export interface ProfileInput {
  firstName: string;
  lastName: string;
  phone: string;
}

export interface PasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface StudentApi {
  overview(): Promise<StudentOverview>;
  updateProfile(input: ProfileInput): Promise<StudentProfile>;
  linkGithub(username: string): Promise<StudentProfile>;
  unlinkGithub(): Promise<StudentProfile>;
  changePassword(input: PasswordInput): Promise<void>;
}

export interface RoadmapApi {
  get(programId: string): Promise<Roadmap>;
}

export interface PortfolioApi {
  get(): Promise<StudentPortfolio>;
}

export interface MoveTaskInput {
  teamId: string;
  taskId: string;
  column: BoardColumn;
}

export interface ReportBlockerInput {
  teamId: string;
  taskId: string;
  description: string;
  impact?: string;
}

export interface StandupInput {
  teamId: string;
  yesterday: string;
  today: string;
  blockers: string;
}

export interface AiReviewInput {
  teamId: string;
  prNumber: number;
}

export interface SendMessageInput {
  teamId: string;
  body: string;
  kind?: ChatMessageKind;
}

/**
 * The team workspace contract. A backend implements this object; the screens
 * never learn where the data came from. Rules that the server must enforce
 * (FR-015, FR-016, FR-017) are enforced here too, so the demo behaves like the
 * real thing and the UI already handles the refusals.
 */
export interface TeamApi {
  get(teamId: string): Promise<TeamWorkspace>;
  createTask(input: CreateTaskInput): Promise<WorkItem>;
  moveTask(input: MoveTaskInput): Promise<WorkItem>;
  reportBlocker(input: ReportBlockerInput): Promise<BlockerReport>;
  submitStandup(input: StandupInput): Promise<StandupEntry>;
  runAiReview(input: AiReviewInput): Promise<AiReview>;
  sendMessage(input: SendMessageInput): Promise<ChatMessage>;
}

export interface CreateTaskInput {
  teamId: string;
  title: string;
  column: BoardColumn;
  priority: WorkItemPriority;
  assigneeId?: string;
  points?: number;
  storyId?: string;
}

/**
 * The mentor workspace contract (PAGE-MNT-01, PAGE-MNT-04). The dashboard is a
 * single aggregation call so one skeleton covers the whole screen; the tasks
 * view narrows the same board to one team.
 */
export interface MentorApi {
  dashboard(): Promise<MentorDashboard>;
  tasks(input?: MentorTasksInput): Promise<MentorTasksView>;
  evaluateStudent(input: StudentEvaluationInput): Promise<StudentEvaluationResult>;
}

export interface MentorTasksInput {
  teamId?: string;
}
