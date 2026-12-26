import { ApiError } from "../../errors";
import type { Page, PageQuery } from "../../http/pagination";
import { clampLimit } from "../../http/pagination";
import type {
  AdminOverview,
  AiChatBootstrap,
  AiChatConversation,
  AiChatConversationDetail,
  AiChatMessage,
  AiChatTurn,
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
import type {
  AdminApi,
  AiChatApi,
  ApiLayer,
  CallOptions,
  MonitorApi,
  SessionApi,
  UpdateMePayload,
} from "../ports";
import {
  demoAdmin,
  demoAiChatConversations,
  demoAiChatMessages,
  demoAiChatSuggestions,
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

export type Scenario = "success" | "empty" | "error" | "reply";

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

  /* ---------------------------------------------------------------- AI chat */

  let conversations: AiChatConversation[] = clone(demoAiChatConversations);
  let threads: Record<string, AiChatMessage[]> = clone(demoAiChatMessages);

  const previewOf = (body: string): string => {
    const firstLine = body.split("\n").find((line) => line.trim().length > 0) ?? body;
    const trimmed = firstLine.trim();
    return trimmed.length > 110 ? `${trimmed.slice(0, 107)}…` : trimmed;
  };

  const titleOf = (body: string): string => {
    const trimmed = body.trim().replace(/\s+/g, " ");
    return trimmed.length > 60 ? `${trimmed.slice(0, 57)}…` : trimmed;
  };

  /**
   * A canned answer chosen from what was asked, so the demo behaves like the
   * real assistant without pretending to be one: same shape, same latency, same
   * failure paths, and it always cites where the answer came from.
   */
  const answerFor = (question: string): {
    body: string;
    sources: string[];
    refinement?: { original: string; improved: string; note: string };
  } => {
    const asked = question.toLowerCase();

    if (asked.includes("standup") || asked.includes("stand-up") || asked.includes("ستاند")) {
      return {
        body:
          "Here is a draft you can paste into the standup form:\n\nYesterday: finished the slot picker layout and wired it to the booking contract.\nToday: validation split for the picker, then the reschedule endpoint (T-131).\nBlockers: none, but the picker is the riskiest task left before review.",
        sources: ["Sprint 04 board", "Standup · 16 Dec"],
      };
    }
    if (asked.includes("certificate") || asked.includes("شهاد")) {
      return {
        body:
          "A certificate is issued after the final evaluation is signed off by your mentor. It is not issued for attendance: it points at the work you shipped, so the pull requests and the portfolio item are linked from it.\n\nEach certificate carries a verification code, so an employer can check it without an account here.",
        sources: ["Programme handbook", "Portfolio"],
      };
    }
    if (asked.includes("pull request") || asked.includes("review") || asked.includes("pr ")) {
      return {
        body:
          "The mentor left two comments on PR #128: the new branch has no test for its failure path, and a repeated string can move into the copy module.\n\nThe test is the real work. Write it on the component that shows the API error, and keep the typed values visible so the student can retry without reloading.",
        sources: ["PR #128", "Mentor review · 16 Dec"],
      };
    }
    if (asked.includes("next") || asked.includes("sprint") || asked.includes("سبرنت")) {
      return {
        body:
          "Two tasks are open before review: the slot picker (T-128) and the reschedule endpoint (T-131).\n\nStart with T-128. It is the only task touching both the API contract and the keyboard flow, and T-131 depends on the same contract, so finishing the picker first stops you writing the request twice.",
        sources: ["Sprint 04 board", "Sprint goal", "Task T-128"],
        refinement: {
          original: question.trim(),
          improved:
            "Which task on Sprint 04 should I start first, and what does finishing it unblock?",
          note: "Naming the sprint and asking what the task unblocks gets an answer you can act on today.",
        },
      };
    }

    return {
      body:
        "I can answer from the platform's own records: your sprint board, mentor notes, pull request reviews, programme rules and your portfolio. Ask about any of those and I will point at where the answer came from.\n\nFor anything outside them I will say so rather than guess.",
      sources: ["Programme handbook"],
    };
  };

  const chat: AiChatApi = {
    async bootstrap(_call?: CallOptions): Promise<AiChatBootstrap> {
      await wait();
      return {
        assistantName: "Bridge",
        assistantTagline: "Answers from your sprint board, reviews and the programme handbook.",
        conversations: empty() ? [] : clone(conversations),
        suggestions: clone(demoAiChatSuggestions),
      };
    },

    async conversation(
      conversationId: string,
      _call?: CallOptions,
    ): Promise<AiChatConversationDetail> {
      await wait();
      const conversation = conversations.find((item) => item.id === conversationId);
      if (!conversation) {
        throw new ApiError("That conversation is not yours, or it no longer exists.", 404);
      }
      return { conversation: clone(conversation), messages: clone(threads[conversationId] ?? []) };
    },

    async send(payload): Promise<AiChatTurn> {
      const body = payload.body.trim();
      if (body.length === 0) {
        throw new ApiError("Write a message first.", 422);
      }

      await wait();

      // `?state=reply` loads the thread and fails only the answer, which is the
      // chat's own failure: the message is kept and offered for retry.
      if (scenario() === "reply") {
        throw new ApiError("The assistant did not answer.", 503);
      }

      const existing = payload.conversationId
        ? conversations.find((item) => item.id === payload.conversationId)
        : undefined;
      if (payload.conversationId && !existing) {
        throw new ApiError("That conversation is not yours, or it no longer exists.", 404);
      }

      const conversationId = existing?.id ?? `CV-${conversations.length + 10}`;
      const sentAt = new Date().toISOString();
      const userMessage: AiChatMessage = {
        id: `AIM-${Date.now()}-u`,
        conversationId,
        author: "user",
        body,
        createdAt: sentAt,
        status: "sent",
      };

      // The reply takes longer than the send: that is the typing indicator's window.
      await sleep(1_100);

      const answer = answerFor(body);
      const assistantMessage: AiChatMessage = {
        id: `AIM-${Date.now()}-a`,
        conversationId,
        author: "assistant",
        body: answer.body,
        createdAt: new Date().toISOString(),
        status: "sent",
        sources: answer.sources,
        ...(answer.refinement ? { refinement: answer.refinement } : {}),
      };

      const conversation: AiChatConversation = {
        id: conversationId,
        title: existing?.title ?? titleOf(body),
        preview: previewOf(answer.body),
        messageCount: (existing?.messageCount ?? 0) + 2,
        createdAt: existing?.createdAt ?? sentAt,
        updatedAt: assistantMessage.createdAt,
      };

      threads = {
        ...threads,
        [conversationId]: [...(threads[conversationId] ?? []), userMessage, assistantMessage],
      };
      conversations = [conversation, ...conversations.filter((item) => item.id !== conversationId)];

      return clone({ conversation, userMessage, assistantMessage });
    },
  };

  return { mode: "mock", session, admin, monitor, chat };
}
