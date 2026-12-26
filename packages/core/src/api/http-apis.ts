import type { HttpClient } from "../http/client";
import { queryFrom, type Page, type PageQuery } from "../http/pagination";
import { ServiceNotConnectedError } from "../errors";
import type {
  AdminOverview,
  AdminOverviewResponse,
  AiChatBootstrap,
  AiChatConversationDetail,
  AiChatTurn,
  AuditLogPage,
  AuditLogQuery,
  CommercePolicy,
  CreateListingPayload,
  DisputeSummary,
  LoginPayload,
  LoginResponse,
  MonitorBooking,
  MonitorDashboardResponse,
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
  UpdateListingPayload,
  UserDirectoryPage,
  UserDirectoryQuery,
} from "./contracts";
import {
  adminRoutes,
  aiChatRoutes,
  authRoutes,
  dashboardRoutes,
  disputeRoutes,
  monitorRoutes,
} from "./routes";
import type { AdminApi, AiChatApi, CallOptions, MonitorApi, SessionApi, UpdateMePayload } from "./ports";

/**
 * Some admin controllers pass the service result straight through and some wrap
 * it in `{ items }`. Reading both keeps the screen working either way instead
 * of failing on a wrapper the front end guessed wrong.
 */
function toItems<T>(value: T[] | { items: T[] }): T[] {
  return Array.isArray(value) ? value : value.items;
}

export function createHttpSessionApi(client: HttpClient): SessionApi {
  return {
    async me(options?: CallOptions): Promise<SessionUser> {
      const { user } = await client.get<LoginResponse>(authRoutes.me, { signal: options?.signal });
      return user;
    },

    async login(payload: LoginPayload, options?: CallOptions): Promise<SessionUser> {
      const { user } = await client.post<LoginResponse>(authRoutes.login, payload, {
        signal: options?.signal,
      });
      return user;
    },

    async refresh(options?: CallOptions): Promise<SessionUser> {
      const { user } = await client.post<LoginResponse>(authRoutes.refresh, undefined, {
        signal: options?.signal,
        // A refresh that 401s means the session is over: do not refresh again.
        retried: true,
      });
      return user;
    },

    async logout(): Promise<void> {
      await client.post<void>(authRoutes.logout);
    },

    async updateMe(payload: UpdateMePayload): Promise<SessionUser> {
      const { user } = await client.patch<LoginResponse>(authRoutes.me, payload);
      return user;
    },

    async changePassword(payload): Promise<void> {
      await client.post<void>(authRoutes.changePassword, payload);
    },
  };
}

export function createHttpAdminApi(client: HttpClient): AdminApi {
  return {
    async overview(options?: CallOptions): Promise<AdminOverview> {
      const response = await client.get<AdminOverviewResponse>(dashboardRoutes.adminOverview, {
        signal: options?.signal,
      });
      return response.overview;
    },

    users(query: UserDirectoryQuery, options?: CallOptions): Promise<UserDirectoryPage> {
      return client.get<UserDirectoryPage>(adminRoutes.users, {
        query: {
          role: query.role,
          accountStatus: query.accountStatus,
          page: query.page,
          limit: query.limit,
        },
        signal: options?.signal,
      });
    },

    async pendingStaff(options?: CallOptions): Promise<PendingStaffEntry[]> {
      const value = await client.get<PendingStaffEntry[] | { items: PendingStaffEntry[] }>(
        adminRoutes.pendingStaff,
        { query: { limit: 100 }, signal: options?.signal },
      );
      return toItems(value);
    },

    staffCvLink(profileId: string, options?: CallOptions): Promise<StaffCvLink> {
      return client.get<StaffCvLink>(adminRoutes.staffCvUrl(profileId), {
        signal: options?.signal,
      });
    },

    async approveStaff(profileId: string): Promise<void> {
      await client.post<void>(adminRoutes.approveStaff(profileId));
    },

    async rejectStaff(profileId: string, reason: string): Promise<void> {
      await client.post<void>(adminRoutes.rejectStaff(profileId), { reason });
    },

    async suspendUser(userId: string, reason: string): Promise<void> {
      await client.post<void>(adminRoutes.suspendUser(userId), { reason });
    },

    async reactivateUser(userId: string, reason?: string): Promise<void> {
      await client.post<void>(adminRoutes.reactivateUser(userId), reason ? { reason } : {});
    },

    async pendingPrograms(options?: CallOptions): Promise<PendingProgram[]> {
      const value = await client.get<PendingProgram[] | { items: PendingProgram[] }>(
        adminRoutes.pendingPrograms,
        { query: { limit: 100 }, signal: options?.signal },
      );
      return toItems(value);
    },

    async approveProgram(programId: string): Promise<void> {
      await client.post<void>(adminRoutes.approveProgram(programId));
    },

    async rejectProgram(programId: string, reason: string): Promise<void> {
      await client.post<void>(adminRoutes.rejectProgram(programId), { reason });
    },

    async updateProgramPricing(programId: string, priceAmount: number, reason?: string): Promise<void> {
      await client.patch<void>(adminRoutes.programPricing(programId), { priceAmount, reason });
    },

    async pendingPayouts(options?: CallOptions): Promise<PendingPayout[]> {
      const value = await client.get<PendingPayout[] | { items: PendingPayout[] }>(
        adminRoutes.pendingPayouts,
        { query: { limit: 100 }, signal: options?.signal },
      );
      return toItems(value);
    },

    async settlePayout(payoutId: string, externalTransferRef: string): Promise<void> {
      await client.post<void>(adminRoutes.settlePayout(payoutId), { externalTransferRef });
    },

    async rejectPayout(payoutId: string, reason: string): Promise<void> {
      await client.post<void>(adminRoutes.rejectPayout(payoutId), { reason });
    },

    async commercePolicy(options?: CallOptions): Promise<CommercePolicy> {
      const { policy } = await client.get<{ policy: CommercePolicy }>(adminRoutes.commercePolicy, {
        signal: options?.signal,
      });
      return policy;
    },

    auditLogs(query: AuditLogQuery = {}, options?: CallOptions): Promise<AuditLogPage> {
      return client.get<AuditLogPage>(adminRoutes.auditLogs, {
        query: {
          actionType: query.actionType,
          targetEntity: query.targetEntity,
          targetId: query.targetId,
          actorUserId: query.actorUserId,
          limit: query.limit ?? 25,
          beforeCreatedAt: query.beforeCreatedAt,
        },
        signal: options?.signal,
      });
    },

    async disputes(options?: CallOptions): Promise<DisputeSummary[]> {
      const value = await client.get<DisputeSummary[] | { items: DisputeSummary[] }>(
        disputeRoutes.list,
        { signal: options?.signal },
      );
      return toItems(value);
    },

    async resolveDispute(disputeId: string, payload: ResolveDisputePayload): Promise<void> {
      await client.post<void>(adminRoutes.resolveDispute(disputeId), payload);
    },

    async moderateReview(reviewId: string, flag: ReviewQualityFlag): Promise<void> {
      await client.patch<void>(adminRoutes.moderateReview(reviewId), { adminQualityFlag: flag });
    },

    async refundEnrollment(enrollmentId: string, reason: string): Promise<void> {
      await client.post<void>(adminRoutes.refundEnrollment(enrollmentId), { reason });
    },
  };
}

export function createHttpMonitorApi(client: HttpClient): MonitorApi {
  return {
    async dashboard(options?: CallOptions): Promise<MonitorDashboardSummary> {
      const response = await client.get<MonitorDashboardResponse>(dashboardRoutes.monitor, {
        signal: options?.signal,
      });
      return response.summary;
    },

    myListing(): Promise<MonitorListing | null> {
      return Promise.reject(
        new ServiceNotConnectedError(
          "Reading your own listing (the backend has no GET /monitors/listings/me yet)",
        ),
      );
    },

    async createListing(payload: CreateListingPayload): Promise<MonitorListing> {
      const { listing } = await client.post<{ listing: MonitorListing }>(
        monitorRoutes.listings,
        payload,
      );
      return listing;
    },

    async updateListing(listingId: string, payload: UpdateListingPayload): Promise<MonitorListing> {
      const { listing } = await client.patch<{ listing: MonitorListing }>(
        monitorRoutes.listing(listingId),
        payload,
      );
      return listing;
    },

    bookings(query: PageQuery = {}, options?: CallOptions): Promise<Page<MonitorBooking>> {
      return client.get<Page<MonitorBooking>>(monitorRoutes.myBookings, {
        query: queryFrom(query),
        signal: options?.signal,
      });
    },

    async updateMeetUrl(bookingId: string, meetingUrl: string): Promise<MonitorBooking> {
      const { booking } = await client.patch<{ booking: MonitorBooking }>(
        monitorRoutes.meetUrl(bookingId),
        { meetingUrl },
      );
      return booking;
    },

    async deliverBooking(bookingId: string, payload = {}): Promise<MonitorBooking> {
      const { booking } = await client.post<{ booking: MonitorBooking }>(
        monitorRoutes.deliver(bookingId),
        payload,
      );
      return booking;
    },

    async confirmComplete(bookingId: string): Promise<MonitorBooking> {
      const { booking } = await client.post<{ booking: MonitorBooking }>(
        monitorRoutes.confirmComplete(bookingId),
        {},
      );
      return booking;
    },

    async cancelBooking(bookingId: string, reason?: string): Promise<MonitorBooking> {
      const { booking } = await client.post<{ booking: MonitorBooking }>(
        monitorRoutes.cancel(bookingId),
        reason ? { reason } : {},
      );
      return booking;
    },

    wallet(query: PageQuery = {}, options?: CallOptions): Promise<MonitorWallet> {
      return client.get<MonitorWallet>(monitorRoutes.wallet, {
        query: queryFrom(query),
        signal: options?.signal,
      });
    },

    async updatePayoutMethod(payload: PayoutSettings): Promise<PayoutSettings> {
      const { payoutSettings } = await client.patch<{ payoutSettings: PayoutSettings }>(
        monitorRoutes.payoutMethod,
        payload,
      );
      return payoutSettings;
    },

    withdrawals(query: PageQuery = {}, options?: CallOptions): Promise<Page<PayoutRequest>> {
      return client.get<Page<PayoutRequest>>(monitorRoutes.withdrawals, {
        query: queryFrom(query),
        signal: options?.signal,
      });
    },

    async requestWithdrawal(amount: number): Promise<PayoutRequest> {
      const { payoutRequest } = await client.post<{ payoutRequest: PayoutRequest }>(
        monitorRoutes.withdrawals,
        { amount },
      );
      return payoutRequest;
    },
  };
}

export function createHttpAiChatApi(client: HttpClient): AiChatApi {
  return {
    bootstrap(options?: CallOptions): Promise<AiChatBootstrap> {
      return client.get<AiChatBootstrap>(aiChatRoutes.bootstrap, { signal: options?.signal });
    },

    conversation(
      conversationId: string,
      options?: CallOptions,
    ): Promise<AiChatConversationDetail> {
      return client.get<AiChatConversationDetail>(aiChatRoutes.conversation(conversationId), {
        signal: options?.signal,
      });
    },

    send(
      payload: SendAiChatMessagePayload,
      options?: CallOptions,
    ): Promise<AiChatTurn> {
      // The reply is part of the response: the screen never has to poll a job.
      return client.post<AiChatTurn>(
        aiChatRoutes.messages,
        { body: payload.body, conversationId: payload.conversationId },
        { signal: options?.signal },
      );
    },
  };
}
