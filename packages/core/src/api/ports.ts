import type { Page, PageQuery } from "../http/pagination";
import type { ApiMode } from "../config";
import type {
  AdminOverview,
  AiChatBootstrap,
  AiChatConversationDetail,
  AiChatTurn,
  AuditLogPage,
  AuditLogQuery,
  ChangePasswordPayload,
  CommercePolicy,
  CreateListingPayload,
  DisputeSummary,
  LoginPayload,
  MonitorBooking,
  MonitorDashboardSummary,
  MonitorListing,
  MonitorWallet,
  PayoutRequest,
  PayoutSettings,
  PendingPayout,
  PendingProgram,
  PendingStaffEntry,
  ResolveDisputePayload,
  ReviewQualityFlag,
  SendAiChatMessagePayload,
  SessionUser,
  StaffCvLink,
  PreferredLocale,
  UpdateListingPayload,
  UserDirectoryPage,
  UserDirectoryQuery,
} from "./contracts";

/** Every call accepts a signal so a screen that unmounts cancels its work. */
export interface CallOptions {
  signal?: AbortSignal;
}

export interface UpdateMePayload {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  preferredLocale?: PreferredLocale;
}

/**
 * The signed-in session. The backend sets httpOnly cookies on login and refresh
 * and answers `{ user }`; there is no token for the client to hold.
 */
export interface SessionApi {
  me(options?: CallOptions): Promise<SessionUser>;
  login(payload: LoginPayload, options?: CallOptions): Promise<SessionUser>;
  refresh(options?: CallOptions): Promise<SessionUser>;
  logout(): Promise<void>;
  updateMe(payload: UpdateMePayload): Promise<SessionUser>;
  changePassword(payload: ChangePasswordPayload): Promise<void>;
}

/** The admin console: staff approval, program moderation, money, trust, users. */
export interface AdminApi {
  overview(options?: CallOptions): Promise<AdminOverview>;
  users(query: UserDirectoryQuery, options?: CallOptions): Promise<UserDirectoryPage>;
  pendingStaff(options?: CallOptions): Promise<PendingStaffEntry[]>;
  staffCvLink(profileId: string, options?: CallOptions): Promise<StaffCvLink>;
  approveStaff(profileId: string): Promise<void>;
  rejectStaff(profileId: string, reason: string): Promise<void>;
  suspendUser(userId: string, reason: string): Promise<void>;
  reactivateUser(userId: string, reason?: string): Promise<void>;
  pendingPrograms(options?: CallOptions): Promise<PendingProgram[]>;
  approveProgram(programId: string): Promise<void>;
  rejectProgram(programId: string, reason: string): Promise<void>;
  updateProgramPricing(programId: string, priceAmount: number, reason?: string): Promise<void>;
  pendingPayouts(options?: CallOptions): Promise<PendingPayout[]>;
  settlePayout(payoutId: string, externalTransferRef: string): Promise<void>;
  rejectPayout(payoutId: string, reason: string): Promise<void>;
  commercePolicy(options?: CallOptions): Promise<CommercePolicy>;
  auditLogs(query?: AuditLogQuery, options?: CallOptions): Promise<AuditLogPage>;
  disputes(options?: CallOptions): Promise<DisputeSummary[]>;
  resolveDispute(disputeId: string, payload: ResolveDisputePayload): Promise<void>;
  moderateReview(reviewId: string, flag: ReviewQualityFlag): Promise<void>;
  refundEnrollment(enrollmentId: string, reason: string): Promise<void>;
}

export interface DeliverBookingPayload {
  sessionNotes?: string;
}

/** The Personal Monitor workspace: listing, sessions, wallet. */
export interface MonitorApi {
  dashboard(options?: CallOptions): Promise<MonitorDashboardSummary>;
  /**
   * There is no `GET /monitors/listings/me` on the backend yet, so in HTTP mode
   * this call reports the gap instead of guessing a route.
   */
  myListing(options?: CallOptions): Promise<MonitorListing | null>;
  createListing(payload: CreateListingPayload): Promise<MonitorListing>;
  updateListing(listingId: string, payload: UpdateListingPayload): Promise<MonitorListing>;
  bookings(query?: PageQuery, options?: CallOptions): Promise<Page<MonitorBooking>>;
  updateMeetUrl(bookingId: string, meetingUrl: string): Promise<MonitorBooking>;
  deliverBooking(bookingId: string, payload?: DeliverBookingPayload): Promise<MonitorBooking>;
  confirmComplete(bookingId: string): Promise<MonitorBooking>;
  cancelBooking(bookingId: string, reason?: string): Promise<MonitorBooking>;
  wallet(query?: PageQuery, options?: CallOptions): Promise<MonitorWallet>;
  updatePayoutMethod(payload: PayoutSettings): Promise<PayoutSettings>;
  withdrawals(query?: PageQuery, options?: CallOptions): Promise<Page<PayoutRequest>>;
  requestWithdrawal(amount: number): Promise<PayoutRequest>;
}

/**
 * The platform assistant. It is a shared element, not one workspace's tool, so
 * it sits beside the session rather than inside a role's API.
 */
export interface AiChatApi {
  /** Conversations and starter prompts, in one call, for the empty screen. */
  bootstrap(options?: CallOptions): Promise<AiChatBootstrap>;
  conversation(conversationId: string, options?: CallOptions): Promise<AiChatConversationDetail>;
  /** Stores the user turn and answers it; the reply is the return value. */
  send(payload: SendAiChatMessagePayload, options?: CallOptions): Promise<AiChatTurn>;
}

/**
 * What the app is handed at boot. `mode` is informational: the screens only
 * ever see the interfaces above, which is what makes the switch a flag.
 */
export interface ApiLayer {
  mode: ApiMode;
  session: SessionApi;
  admin: AdminApi;
  monitor: MonitorApi;
  chat: AiChatApi;
}
