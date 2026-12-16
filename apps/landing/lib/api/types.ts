/**
 * The contract the auth UI talks to. The backend team implements this interface;
 * nothing in the UI changes when the stub is replaced by real HTTP calls.
 */

export type Role = "student" | "mentor" | "monitor";

export interface RegisterInput {
  role: Role;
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
