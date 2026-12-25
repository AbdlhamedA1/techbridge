import { ApiError } from "../../errors";
import type { Page, PageQuery } from "../../http/pagination";
import { clampLimit } from "../../http/pagination";
import type {
  AdminOverview,
  AuditLogPage,
  AuditLogQuery,
  CommercePolicy,
  CreateListingPayload,
  DisputeSummary,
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
  SessionUser,
  StaffCvLink,
  UpdateListingPayload,
  UserDirectoryPage,
  UserDirectoryQuery,
} from "../contracts";
import type { AdminApi, ApiLayer, CallOptions, MonitorApi, SessionApi, UpdateMePayload } from "../ports";
import {
  demoAdmin,
  demoAdminOverview,
  demoAuditLogs,
  demoBookings,
  demoCommercePolicy,
  demoDisputes,
  demoListing,
  demoMonitor,
  demoMonitorSummary,
  demoPendingPayouts,
  demoPendingPrograms,
  demoPendingStaff,
  demoStudent,
  demoUsers,
  demoWallet,
  demoWithdrawals,
} from "./fixtures";

export type Scenario = "success" | "empty" | "error";

export interface MockOptions {
  /** `?state=empty` / `?state=error` in the demo, so every state is reviewable. */
  scenario?: () => Scenario;
  /** Simulated latency, so loading skeletons are visible in the demo. */
  latencyMs?: number;
}

const clone = <T>(value: T): T => structuredClone(value);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Fixtures behind the same interfaces the HTTP clients implement. The demo app
 * runs on these today; switching `VITE_API_MODE` to `http` swaps every screen
 * onto the real routes with no component change.
 */
export function createMockApiLayer(options: MockOptions = {}): ApiLayer {
  const scenario = options.scenario ?? (() => "success" as Scenario);
  const latency = options.latencyMs ?? 420;

  const wait = async (): Promise<void> => {
    await sleep(latency);
    if (scenario() === "error") {
      throw new ApiError("The service did not answer. This is the error state.", 503);
    }
  };
  const empty = (): boolean => scenario() === "empty";

  /* ---------------------------------------------------------------- session */

  let current: SessionUser = { ...demoAdmin };

  const session: SessionApi = {
    async me(_call?: CallOptions): Promise<SessionUser> {
      // The shell is not part of the page-state demo: `?state=error` must show a
      // screen failing, not a broken session.
      await sleep(latency);
      return clone(current);
    },

    async login(payload, _call?: CallOptions): Promise<SessionUser> {
      await sleep(latency);
      if (scenario() === "error") {
        throw new ApiError("That email or password is not right.", 401);
      }
      const identifier = payload.identifier.toLowerCase();
      const match = identifier.includes("monitor")
        ? demoMonitor
        : identifier.includes("student")
          ? demoStudent
          : demoAdmin;
      current = { ...match };
      return clone(current);
    },

    async refresh(_call?: CallOptions): Promise<SessionUser> {
      await sleep(latency);
      return clone(current);
    },

    async logout(): Promise<void> {
      await sleep(120);
    },

    async updateMe(payload: UpdateMePayload): Promise<SessionUser> {
      await wait();
      current = { ...current, ...payload };
      return clone(current);
    },

    async changePassword(): Promise<void> {
      await wait();
    },
  };

  /* ------------------------------------------------------------------ admin */

  let overview: AdminOverview = clone(demoAdminOverview);
  let staff: PendingStaffEntry[] = clone(demoPendingStaff);
  let programs: PendingProgram[] = clone(demoPendingPrograms);
  let payouts: PendingPayout[] = clone(demoPendingPayouts);
  let policy: CommercePolicy = clone(demoCommercePolicy);
  let auditLogs: AuditLogPage["items"] = clone(demoAuditLogs);
  let disputes: DisputeSummary[] = clone(demoDisputes);
  let users: SessionUser[] = clone(demoUsers);

  const recordAudit = (actionType: string, targetEntity: string, targetId: string): void => {
    auditLogs = [
      {
        id: `AL-${900 + auditLogs.length}`,
        actorUserId: current.id,
        actorRole: current.role,
        actionType,
        targetEntity,
        targetId,
        ipAddress: "127.0.0.1",
        createdAt: new Date().toISOString(),
      },
      ...auditLogs,
    ];
  };

  const admin: AdminApi = {
    async overview(_call?: CallOptions): Promise<AdminOverview> {
      await wait();
      return clone(overview);
    },

    async users(query: UserDirectoryQuery, _call?: CallOptions): Promise<UserDirectoryPage> {
      await wait();
      const limit = clampLimit(query.limit ?? 20);
      const page = Math.max(query.page ?? 1, 1);
      const filtered = users.filter(
        (user) =>
          (!query.role || user.role === query.role) &&
          (!query.accountStatus || user.accountStatus === query.accountStatus),
      );
      const start = (page - 1) * limit;
      const items = empty() ? [] : filtered.slice(start, start + limit);
      return { items: clone(items), page, hasMore: start + limit < filtered.length };
    },

    async pendingStaff(_call?: CallOptions): Promise<PendingStaffEntry[]> {
      await wait();
      return empty() ? [] : clone(staff);
    },

    async staffCvLink(profileId: string, _call?: CallOptions): Promise<StaffCvLink> {
      await wait();
      const entry = staff.find((item) => item.profile.id === profileId);
      if (!entry) throw new ApiError("That staff profile is no longer pending.", 404);
      return {
        profileId,
        signedUrl: `https://files.techbridge.local/cv/${profileId}?signature=demo`,
        expiresInSeconds: 300,
        mimeType: entry.profile.cvMimeType,
        originalFilename: entry.profile.cvOriginalFilename,
      };
    },

    async approveStaff(profileId: string): Promise<void> {
      await wait();
      staff = staff.filter((item) => item.profile.id !== profileId);
      overview = { ...overview, pendingStaffApprovalsCount: Math.max(0, overview.pendingStaffApprovalsCount - 1) };
      recordAudit("STAFF_APPROVED", "MentorMonitorProfile", profileId);
    },

    async rejectStaff(profileId: string, _reason: string): Promise<void> {
      await wait();
      staff = staff.filter((item) => item.profile.id !== profileId);
      overview = { ...overview, pendingStaffApprovalsCount: Math.max(0, overview.pendingStaffApprovalsCount - 1) };
      recordAudit("STAFF_REJECTED", "MentorMonitorProfile", profileId);
    },

    async suspendUser(userId: string, _reason: string): Promise<void> {
      await wait();
      users = users.map((user) =>
        user.id === userId ? { ...user, accountStatus: "suspended" as const } : user,
      );
      recordAudit("USER_SUSPENDED", "UserAccount", userId);
    },

    async reactivateUser(userId: string, _reason?: string): Promise<void> {
      await wait();
      users = users.map((user) =>
        user.id === userId ? { ...user, accountStatus: "active" as const } : user,
      );
      recordAudit("USER_REACTIVATED", "UserAccount", userId);
    },

    async pendingPrograms(_call?: CallOptions): Promise<PendingProgram[]> {
      await wait();
      return empty() ? [] : clone(programs);
    },

    async approveProgram(programId: string): Promise<void> {
      await wait();
      programs = programs.filter((program) => program.id !== programId);
      recordAudit("PROGRAM_APPROVED", "ProgramRoadmap", programId);
    },

    async rejectProgram(programId: string, _reason: string): Promise<void> {
      await wait();
      programs = programs.filter((program) => program.id !== programId);
      recordAudit("PROGRAM_REJECTED", "ProgramRoadmap", programId);
    },

    async updateProgramPricing(programId: string, priceAmount: number, _reason?: string): Promise<void> {
      await wait();
      programs = programs.map((program) =>
        program.id === programId ? { ...program, priceAmount } : program,
      );
      recordAudit("PROGRAM_PRICING_UPDATED", "ProgramRoadmap", programId);
    },

    async pendingPayouts(_call?: CallOptions): Promise<PendingPayout[]> {
      await wait();
      return empty() ? [] : clone(payouts);
    },

    async settlePayout(payoutId: string, externalTransferRef: string): Promise<void> {
      await wait();
      payouts = payouts.filter((payout) => payout.id !== payoutId);
      overview = {
        ...overview,
        commerce: {
          ...overview.commerce,
          pendingWithdrawalsCount: Math.max(0, overview.commerce.pendingWithdrawalsCount - 1),
        },
      };
      recordAudit("PAYOUT_SETTLED", "MonitorPayoutRequest", `${payoutId}:${externalTransferRef}`);
    },

    async rejectPayout(payoutId: string, _reason: string): Promise<void> {
      await wait();
      payouts = payouts.filter((payout) => payout.id !== payoutId);
      recordAudit("PAYOUT_REJECTED", "MonitorPayoutRequest", payoutId);
    },

    async commercePolicy(_call?: CallOptions): Promise<CommercePolicy> {
      await wait();
      return clone(policy);
    },

    async auditLogs(query: AuditLogQuery = {}, _call?: CallOptions): Promise<AuditLogPage> {
      await wait();
      const limit = clampLimit(query.limit ?? 25);
      const filtered = auditLogs.filter(
        (entry) =>
          (!query.actionType || entry.actionType === query.actionType) &&
          (!query.targetEntity || entry.targetEntity === query.targetEntity),
      );
      return { items: clone(filtered.slice(0, limit)), nextCursor: null };
    },

    async disputes(_call?: CallOptions): Promise<DisputeSummary[]> {
      await wait();
      return empty() ? [] : clone(disputes);
    },

    async resolveDispute(disputeId: string, payload: ResolveDisputePayload): Promise<void> {
      await wait();
      disputes = disputes.map((dispute) =>
        dispute.id === disputeId
          ? {
              ...dispute,
              status: "resolved" as const,
              resolutionOutcome: payload.resolutionOutcome,
              resolutionNotes: payload.resolutionNotes,
            }
          : dispute,
      );
      overview = { ...overview, openDisputesCount: disputes.filter((d) => d.status !== "resolved").length };
      recordAudit("DISPUTE_RESOLVED", "BookingDispute", disputeId);
    },

    async moderateReview(reviewId: string, flag: ReviewQualityFlag): Promise<void> {
      await wait();
      recordAudit(`REVIEW_${flag.toUpperCase()}`, "RatingReview", reviewId);
    },

    async refundEnrollment(enrollmentId: string, _reason: string): Promise<void> {
      await wait();
      recordAudit("ENROLLMENT_REFUNDED", "ProgramEnrollment", enrollmentId);
    },
  };

  /* ---------------------------------------------------------------- monitor */

  let summary: MonitorDashboardSummary = clone(demoMonitorSummary);
  let listing: MonitorListing = clone(demoListing);
  let bookings: MonitorBooking[] = clone(demoBookings);
  let wallet: MonitorWallet = clone(demoWallet);
  let withdrawals: PayoutRequest[] = clone(demoWithdrawals);

  const page = <T>(items: T[], query: PageQuery = {}): Page<T> => {
    const limit = clampLimit(query.limit ?? 25);
    return { items: clone(items.slice(0, limit)), nextCursor: null };
  };

  const monitor: MonitorApi = {
    async dashboard(_call?: CallOptions): Promise<MonitorDashboardSummary> {
      await wait();
      return clone(summary);
    },

    async myListing(_call?: CallOptions): Promise<MonitorListing | null> {
      await wait();
      return empty() ? null : clone(listing);
    },

    async createListing(payload: CreateListingPayload): Promise<MonitorListing> {
      await wait();
      listing = {
        ...payload,
        id: "LS-NEW",
        monitorUserId: current.id,
        currency: "EGP",
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      summary = { ...summary, activeListingsCount: 1 };
      return clone(listing);
    },

    async updateListing(_listingId: string, payload: UpdateListingPayload): Promise<MonitorListing> {
      await wait();
      listing = { ...listing, ...payload, updatedAt: new Date().toISOString() };
      return clone(listing);
    },

    async bookings(query: PageQuery = {}, _call?: CallOptions): Promise<Page<MonitorBooking>> {
      await wait();
      return page(empty() ? [] : bookings, query);
    },

    async updateMeetUrl(bookingId: string, meetingUrl: string): Promise<MonitorBooking> {
      await wait();
      bookings = bookings.map((booking) =>
        booking.id === bookingId
          ? { ...booking, meetingUrl, updatedAt: new Date().toISOString() }
          : booking,
      );
      const updated = bookings.find((booking) => booking.id === bookingId);
      if (!updated) throw new ApiError("That booking is not yours.", 404);
      return clone(updated);
    },

    async deliverBooking(bookingId: string): Promise<MonitorBooking> {
      await wait();
      bookings = bookings.map((booking) =>
        booking.id === bookingId
          ? { ...booking, status: "delivered" as const, deliveredAt: new Date().toISOString() }
          : booking,
      );
      const updated = bookings.find((booking) => booking.id === bookingId);
      if (!updated) throw new ApiError("That booking is not yours.", 404);
      return clone(updated);
    },

    async confirmComplete(bookingId: string): Promise<MonitorBooking> {
      await wait();
      bookings = bookings.map((booking) =>
        booking.id === bookingId
          ? { ...booking, status: "completed" as const, completedAt: new Date().toISOString() }
          : booking,
      );
      const updated = bookings.find((booking) => booking.id === bookingId);
      if (!updated) throw new ApiError("That booking is not yours.", 404);
      return clone(updated);
    },

    async cancelBooking(bookingId: string, _reason?: string): Promise<MonitorBooking> {
      await wait();
      bookings = bookings.map((booking) =>
        booking.id === bookingId ? { ...booking, status: "cancelled" as const } : booking,
      );
      const updated = bookings.find((booking) => booking.id === bookingId);
      if (!updated) throw new ApiError("That booking is not yours.", 404);
      return clone(updated);
    },

    async wallet(query: PageQuery = {}, _call?: CallOptions): Promise<MonitorWallet> {
      await wait();
      return { ...clone(wallet), transactions: clone(page(wallet.transactions, query).items) };
    },

    async updatePayoutMethod(payload: PayoutSettings): Promise<PayoutSettings> {
      await wait();
      wallet = {
        ...wallet,
        payoutMethod: payload.payoutMethod,
        payoutAccountIdentifier: payload.payoutAccountIdentifier,
        payoutAccountHolderName: payload.payoutAccountHolderName,
      };
      summary = { ...summary, payoutMethodConfigured: true };
      return clone(payload);
    },

    async withdrawals(query: PageQuery = {}, _call?: CallOptions): Promise<Page<PayoutRequest>> {
      await wait();
      return page(empty() ? [] : withdrawals, query);
    },

    async requestWithdrawal(amount: number): Promise<PayoutRequest> {
      await wait();
      if (amount < 50) throw new ApiError("The smallest withdrawal is 50 EGP.", 422);
      if (amount > wallet.walletAvailableBalance) {
        throw new ApiError("That is more than your available balance.", 422);
      }
      const request: PayoutRequest = {
        id: `PO-${81 + withdrawals.length}`,
        monitorUserId: current.id,
        amount,
        currency: "EGP",
        payoutMethodSnapshot: wallet.payoutMethod ?? "instapay",
        payoutAccountSnapshot: wallet.payoutAccountIdentifier ?? "",
        payoutHolderSnapshot: wallet.payoutAccountHolderName ?? "",
        status: "pending_admin",
        externalTransferRef: null,
        rejectionReason: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      withdrawals = [request, ...withdrawals];
      wallet = {
        ...wallet,
        walletAvailableBalance: wallet.walletAvailableBalance - amount,
      };
      summary = {
        ...summary,
        walletAvailableBalance: summary.walletAvailableBalance - amount,
        pendingWithdrawalsCount: summary.pendingWithdrawalsCount + 1,
      };
      return clone(request);
    },
  };

  return { mode: "mock", session, admin, monitor };
}
