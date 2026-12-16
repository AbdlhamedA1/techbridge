import type {
  Application,
  Program,
  ProgramFilters,
  Roadmap,
  StudentOverview,
  StudentPortfolio,
  StudentProfile,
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
