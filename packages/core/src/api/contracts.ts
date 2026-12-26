/**
 * Request and response types for the integration surface, mirrored from the
 * backend (`khalaf-droid/Taska`, NestJS, routes under `/api/v1`).
 *
 * Field names and unions are copied from the backend's own constants and view
 * objects, not invented: `USER_ROLES`, `ACCOUNT_STATUSES`,
 * `STAFF_APPROVAL_STATUSES`, `PAYOUT_METHODS`, `BOOKING_STATUSES`,
 * `MONITOR_SERVICE_TYPES` and `PAYOUT_REQUEST_STATUSES` all come from
 * `users.constants.ts` and the monitor schemas.
 */

/* -------------------------------------------------------------- primitives */

export const USER_ROLES = ["student", "mentor", "personal_monitor", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const STAFF_ROLES = ["mentor", "personal_monitor"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ACCOUNT_STATUSES = [
  "pending_verification",
  "pending_approval",
  "active",
  "rejected",
  "suspended",
] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const STAFF_APPROVAL_STATUSES = ["pending", "approved", "rejected"] as const;
export type StaffApprovalStatus = (typeof STAFF_APPROVAL_STATUSES)[number];

export const PAYOUT_METHODS = ["instapay", "bank_transfer", "mobile_wallet"] as const;
export type PayoutMethod = (typeof PAYOUT_METHODS)[number];

export const BOOKING_STATUSES = [
  "pending_payment",
  "confirmed",
  "delivered",
  "disputed",
  "completed",
  "cancelled",
  "refunded",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const MONITOR_SERVICE_TYPES = ["single_session", "hourly", "package", "monthly_followup"] as const;
export type MonitorServiceType = (typeof MONITOR_SERVICE_TYPES)[number];

export const PAYOUT_REQUEST_STATUSES = ["pending_admin", "settled", "rejected"] as const;
export type PayoutRequestStatus = (typeof PAYOUT_REQUEST_STATUSES)[number];

export const TECHNICAL_TRACKS = ["Frontend", "Backend", "Cyber Security"] as const;
export type TechnicalTrack = (typeof TECHNICAL_TRACKS)[number];

export const PREFERRED_LOCALES = ["ar", "en"] as const;
export type PreferredLocale = (typeof PREFERRED_LOCALES)[number];

/** ISO-8601 timestamps arrive as strings over JSON, even where the DB stores Dates. */
export type IsoDateString = string;

/* ----------------------------------------------------------------- session */

/** `PublicUserSummary` — what every authenticated route returns for a person. */
export interface SessionUser {
  id: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  phoneNumber: string;
  emailVerified: boolean;
  accountStatus: AccountStatus;
  preferredLocale: PreferredLocale;
  selectedTrack?: TechnicalTrack;
  staffApprovalStatus?: StaffApprovalStatus;
  lastLoginAt?: IsoDateString | null;
  createdAt?: IsoDateString;
}

export interface LoginPayload {
  /** Email or username; the backend accepts either. */
  identifier: string;
  password: string;
}

export interface LoginResponse {
  user: SessionUser;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

/* ------------------------------------------------------------------- admin */

/** `GET /admin/analytics/overview` → `{ overview, cached }`. */
export interface AdminCommerceOverview {
  paidTransactionsCount: number;
  paidGrossVolumeEgp: number;
  platformFeeRevenueEgp: number;
  heldEscrowEgp: number;
  refundedTransactionsCount: number;
  refundedVolumeEgp: number;
  pendingWithdrawalsCount: number;
  pendingWithdrawalsAmountEgp: number;
}

export interface AdminOverview {
  usersByRole: Record<string, number>;
  usersByStatus: Record<string, number>;
  pendingStaffApprovalsCount: number;
  programsByStatus: Record<string, number>;
  totalEnrolledSeats: number;
  commerce: AdminCommerceOverview;
  openDisputesCount: number;
}

export interface AdminOverviewResponse {
  overview: AdminOverview;
  cached: boolean;
}

/** `GET /admin/users` is offset-paginated (`page`, `hasMore`), unlike the rest. */
export interface UserDirectoryQuery {
  role?: UserRole;
  accountStatus?: AccountStatus;
  page?: number;
  limit?: number;
}

export interface UserDirectoryPage {
  items: SessionUser[];
  page: number;
  hasMore: boolean;
}

export interface StaffProfileSummary {
  id: string;
  userId: string;
  roleType: StaffRole;
  cvOriginalFilename: string;
  cvMimeType: string;
  approvalStatus: StaffApprovalStatus;
  cvScanStatus?: "clean" | "pending_external_scan";
  createdAt?: IsoDateString;
}

/** `GET /admin/staff/pending` returns one entry per profile plus its account. */
export interface PendingStaffEntry {
  profile: StaffProfileSummary;
  user: SessionUser | null;
}

export interface StaffCvLink {
  profileId: string;
  signedUrl: string;
  expiresInSeconds: number;
  mimeType: string;
  originalFilename: string;
}

export interface PendingProgram {
  id: string;
  title: string;
  mentorUserId: string;
  approvalStatus?: string;
  priceAmount?: number;
  currency?: "EGP";
  submittedAt?: IsoDateString | null;
  createdAt?: IsoDateString;
}

export interface PendingPayout {
  id: string;
  monitorUserId: string;
  amount: number;
  currency: "EGP";
  payoutMethodSnapshot: PayoutMethod;
  payoutAccountSnapshot: string;
  payoutHolderSnapshot: string;
  status: PayoutRequestStatus;
  createdAt: IsoDateString;
}

export interface CommercePolicy {
  programCommissionPercent: number;
  monitorCommissionPercent: number;
  checkoutHoldMinutes: number;
  escrowReleaseDelayHours: number;
  preCohortRefundWindowHours: number;
}

export interface AuditLogEntry {
  id: string;
  actorUserId: string | null;
  actorRole: string | null;
  actionType: string;
  targetEntity: string;
  targetId: string;
  ipAddress?: string | null;
  createdAt: IsoDateString;
}

export interface AuditLogQuery {
  actionType?: string;
  targetEntity?: string;
  targetId?: string;
  actorUserId?: string;
  limit?: number;
  beforeCreatedAt?: string;
}

export interface AuditLogPage {
  items: AuditLogEntry[];
  nextCursor?: string | null;
}

export const DISPUTE_REASON_CATEGORIES = ["no_show", "service_quality", "billing", "other"] as const;
export type DisputeReasonCategory = (typeof DISPUTE_REASON_CATEGORIES)[number];

export const DISPUTE_STATUSES = ["open", "under_review", "resolved"] as const;
export type DisputeStatus = (typeof DISPUTE_STATUSES)[number];

export const DISPUTE_RESOLUTION_OUTCOMES = [
  "refund_student",
  "release_to_monitor",
  "partial_split",
] as const;
export type DisputeResolutionOutcome = (typeof DISPUTE_RESOLUTION_OUTCOMES)[number];

export interface DisputeSummary {
  id: string;
  bookingId: string;
  studentUserId: string;
  monitorUserId: string;
  reasonCategory: DisputeReasonCategory;
  description: string;
  status: DisputeStatus;
  resolutionOutcome?: DisputeResolutionOutcome | null;
  resolutionNotes?: string | null;
  createdAt: IsoDateString;
}

export interface ResolveDisputePayload {
  resolutionOutcome: DisputeResolutionOutcome;
  /** Required when the outcome is `partial_split` (1–99). */
  studentRefundPercent?: number;
  resolutionNotes: string;
}

export const REVIEW_QUALITY_FLAGS = ["pending", "approved", "flagged"] as const;
export type ReviewQualityFlag = (typeof REVIEW_QUALITY_FLAGS)[number];

export interface ReviewSummary {
  id: string;
  targetUserId: string;
  authorUserId: string;
  ratingScore: number;
  comment: string | null;
  adminQualityFlag: ReviewQualityFlag;
  createdAt: IsoDateString;
}

/* ----------------------------------------------------------------- monitor */

/** `GET /dashboards/monitor` → `{ summary, cached }`. */
export interface MonitorDashboardSummary {
  walletAvailableBalance: number;
  walletEscrowPendingBalance: number;
  payoutMethodConfigured: boolean;
  activeListingsCount: number;
  bookingsByStatus: Record<string, number>;
  pendingWithdrawalsCount: number;
  averageRating: number | null;
  reviewCount: number;
}

export interface MonitorDashboardResponse {
  summary: MonitorDashboardSummary;
  cached: boolean;
}

/** Weekly recurring window on a listing; field names mirror the backend schema. */
export interface AvailabilitySlotWindow {
  /** 0 = Sunday … 6 = Saturday. */
  dayOfWeek: number;
  /** "HH:MM", 24-hour, UTC. */
  startTimeUtc: string;
  endTimeUtc: string;
}

export interface MonitorListing {
  id: string;
  monitorUserId: string;
  serviceType: MonitorServiceType;
  title: string;
  description: string;
  specializations: string[];
  priceAmount: number;
  currency: "EGP";
  sessionDurationMinutes: number;
  availabilitySchedule: AvailabilitySlotWindow[];
  isActive: boolean;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
}

export interface CreateListingPayload {
  serviceType: MonitorServiceType;
  title: string;
  description: string;
  specializations: string[];
  priceAmount: number;
  sessionDurationMinutes: number;
  availabilitySchedule: AvailabilitySlotWindow[];
}

export type UpdateListingPayload = Partial<CreateListingPayload> & { isActive?: boolean };

export interface MonitorBooking {
  id: string;
  studentUserId: string;
  monitorUserId: string;
  listingId: string;
  priceSnapshotAmount: number;
  currency: "EGP";
  scheduledStartAt: IsoDateString;
  scheduledEndAt: IsoDateString;
  meetingUrl: string;
  status: BookingStatus;
  holdExpiresAt: IsoDateString | null;
  paymentId: string | null;
  confirmedAt: IsoDateString | null;
  deliveredAt: IsoDateString | null;
  completedAt: IsoDateString | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
}

export interface WalletTransaction {
  id: string;
  ledgerType: string;
  amount: number;
  currency: "EGP";
  createdAt: IsoDateString;
  bookingId?: string | null;
}

/** `GET /monitors/wallet/me` flattens balances and the first ledger page. */
export interface MonitorWallet {
  walletAvailableBalance: number;
  walletEscrowPendingBalance: number;
  payoutMethod?: PayoutMethod | null;
  payoutAccountIdentifier?: string | null;
  payoutAccountHolderName?: string | null;
  transactions: WalletTransaction[];
  transactionsNextCursor: string | null;
}

export interface PayoutSettings {
  payoutMethod: PayoutMethod;
  payoutAccountIdentifier: string;
  payoutAccountHolderName: string;
}

export interface PayoutRequest {
  id: string;
  monitorUserId: string;
  amount: number;
  currency: "EGP";
  payoutMethodSnapshot: PayoutMethod;
  payoutAccountSnapshot: string;
  payoutHolderSnapshot: string;
  status: PayoutRequestStatus;
  externalTransferRef: string | null;
  rejectionReason: string | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
}

/* ---------------------------------------------------------------- AI chat */

/**
 * The platform assistant is a shared element of every space, so its contracts
 * live here with the rest of the integration surface rather than in one
 * workspace. A conversation belongs to the signed-in user; the backend stores
 * the turns and streams the reply, so the client only needs the shapes below.
 */

export const AI_CHAT_AUTHORS = ["user", "assistant"] as const;
export type AiChatAuthor = (typeof AI_CHAT_AUTHORS)[number];

export const AI_CHAT_MESSAGE_STATUSES = ["sent", "pending", "failed"] as const;
export type AiChatMessageStatus = (typeof AI_CHAT_MESSAGE_STATUSES)[number];

/**
 * A sharper version of what the person asked, offered back to them. The
 * platform's audience is students learning to work on a team, so a question
 * that names the sprint, the task and the dependency is worth teaching: the
 * card shows the rewrite and why it earns a better answer.
 */
export interface AiChatRefinement {
  /** The question as it was asked. */
  original: string;
  /** A version that names what the answer needs to be useful. */
  improved: string;
  /** Why the second one gets further. One sentence. */
  note: string;
}

export interface AiChatMessage {
  id: string;
  conversationId: string;
  author: AiChatAuthor;
  body: string;
  createdAt: IsoDateString;
  status: AiChatMessageStatus;
  /** Where an answer came from, when the assistant cites the platform. */
  sources?: string[];
  /** Set on an assistant turn that can teach a better question. */
  refinement?: AiChatRefinement;
}

export interface AiChatConversation {
  id: string;
  title: string;
  /** Last turn, trimmed: what the conversation list shows under the title. */
  preview: string;
  messageCount: number;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
}

export interface AiChatSuggestion {
  id: string;
  prompt: string;
  hint: string;
}

/** `GET /ai/chat/bootstrap`: what the empty screen needs in one call. */
export interface AiChatBootstrap {
  assistantName: string;
  assistantTagline: string;
  conversations: AiChatConversation[];
  suggestions: AiChatSuggestion[];
}

export interface AiChatConversationDetail {
  conversation: AiChatConversation;
  messages: AiChatMessage[];
}

export interface SendAiChatMessagePayload {
  body: string;
  /** Omitted when the visitor is starting a new conversation. */
  conversationId?: string;
}

/** One send: the stored user turn, the reply, and the thread they belong to. */
export interface AiChatTurn {
  conversation: AiChatConversation;
  userMessage: AiChatMessage;
  assistantMessage: AiChatMessage;
}
