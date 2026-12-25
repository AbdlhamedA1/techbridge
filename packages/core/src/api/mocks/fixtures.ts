import type {
  AdminOverview,
  AuditLogEntry,
  CommercePolicy,
  DisputeSummary,
  MonitorBooking,
  MonitorDashboardSummary,
  MonitorListing,
  MonitorWallet,
  PayoutRequest,
  PendingPayout,
  PendingProgram,
  PendingStaffEntry,
  SessionUser,
} from "../contracts";

/**
 * Demo fixtures for the admin and Personal Monitor spaces. They carry the same
 * shapes the backend returns, so a screen written against them needs no change
 * when the HTTP client is switched on. Dates are fixed strings, not `now()`, so
 * a screenshot is reproducible.
 */

const iso = (value: string): string => value;

export const demoAdmin: SessionUser = {
  id: "U-ADM-1",
  role: "admin",
  firstName: "Salma",
  lastName: "Fahmy",
  email: "salma.fahmy@techbridge.local",
  username: "salma.admin",
  phoneNumber: "+201000000001",
  emailVerified: true,
  accountStatus: "active",
  preferredLocale: "en",
};

export const demoMonitor: SessionUser = {
  id: "U-MON-1",
  role: "personal_monitor",
  firstName: "Hana",
  lastName: "Sabry",
  email: "hana.sabry@techbridge.local",
  username: "hana.monitor",
  phoneNumber: "+201000000002",
  emailVerified: true,
  accountStatus: "active",
  preferredLocale: "en",
  staffApprovalStatus: "approved",
};

export const demoStudent: SessionUser = {
  id: "U-STU-1",
  role: "student",
  firstName: "Nour",
  lastName: "Hassan",
  email: "nour.hassan@techbridge.local",
  username: "nour.hassan",
  phoneNumber: "+201000000003",
  emailVerified: true,
  accountStatus: "active",
  preferredLocale: "en",
  selectedTrack: "Frontend",
};

export const demoAdminOverview: AdminOverview = {
  usersByRole: { student: 148, mentor: 11, personal_monitor: 7, admin: 3 },
  usersByStatus: { active: 152, pending_verification: 9, pending_approval: 6, suspended: 2 },
  pendingStaffApprovalsCount: 4,
  programsByStatus: { draft: 3, pending_approval: 2, approved: 9, rejected: 1 },
  totalEnrolledSeats: 186,
  commerce: {
    paidTransactionsCount: 212,
    paidGrossVolumeEgp: 486_500,
    platformFeeRevenueEgp: 72_975,
    heldEscrowEgp: 41_200,
    refundedTransactionsCount: 6,
    refundedVolumeEgp: 14_400,
    pendingWithdrawalsCount: 3,
    pendingWithdrawalsAmountEgp: 18_750,
  },
  openDisputesCount: 3,
};

export const demoPendingStaff: PendingStaffEntry[] = [
  {
    profile: {
      id: "SP-101",
      userId: "U-201",
      roleType: "mentor",
      cvOriginalFilename: "karim-mansour-cv.pdf",
      cvMimeType: "application/pdf",
      approvalStatus: "pending",
      cvScanStatus: "clean",
      createdAt: iso("2026-12-21T09:12:00.000Z"),
    },
    user: {
      id: "U-201",
      role: "mentor",
      firstName: "Karim",
      lastName: "Mansour",
      email: "karim.mansour@example.com",
      username: "karim.mansour",
      phoneNumber: "+201000000011",
      emailVerified: true,
      accountStatus: "pending_approval",
      preferredLocale: "ar",
      staffApprovalStatus: "pending",
    },
  },
  {
    profile: {
      id: "SP-102",
      userId: "U-202",
      roleType: "personal_monitor",
      cvOriginalFilename: "aya-hamdy-cv.docx",
      cvMimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      approvalStatus: "pending",
      cvScanStatus: "pending_external_scan",
      createdAt: iso("2026-12-22T14:40:00.000Z"),
    },
    user: {
      id: "U-202",
      role: "personal_monitor",
      firstName: "Aya",
      lastName: "Hamdy",
      email: "aya.hamdy@example.com",
      username: "aya.hamdy",
      phoneNumber: "+201000000012",
      emailVerified: true,
      accountStatus: "pending_approval",
      preferredLocale: "en",
      staffApprovalStatus: "pending",
    },
  },
];

export const demoPendingPrograms: PendingProgram[] = [
  {
    id: "PR-31",
    title: "Backend Engineering with NestJS",
    mentorUserId: "U-201",
    approvalStatus: "pending_approval",
    priceAmount: 4_500,
    currency: "EGP",
    submittedAt: iso("2026-12-22T10:05:00.000Z"),
  },
  {
    id: "PR-32",
    title: "Applied Cyber Security Foundations",
    mentorUserId: "U-205",
    approvalStatus: "pending_approval",
    priceAmount: 5_200,
    currency: "EGP",
    submittedAt: iso("2026-12-23T08:30:00.000Z"),
  },
];

export const demoPendingPayouts: PendingPayout[] = [
  {
    id: "PO-77",
    monitorUserId: "U-MON-2",
    amount: 6_250,
    currency: "EGP",
    payoutMethodSnapshot: "instapay",
    payoutAccountSnapshot: "mostafa.adel@instapay",
    payoutHolderSnapshot: "Mostafa Adel",
    status: "pending_admin",
    createdAt: iso("2026-12-24T11:20:00.000Z"),
  },
];

export const demoCommercePolicy: CommercePolicy = {
  programCommissionPercent: 15,
  monitorCommissionPercent: 12,
  checkoutHoldMinutes: 30,
  escrowReleaseDelayHours: 168,
  preCohortRefundWindowHours: 72,
};

export const demoAuditLogs: AuditLogEntry[] = [
  {
    id: "AL-901",
    actorUserId: "U-ADM-1",
    actorRole: "admin",
    actionType: "STAFF_APPROVED",
    targetEntity: "MentorMonitorProfile",
    targetId: "SP-98",
    ipAddress: "156.203.11.4",
    createdAt: iso("2026-12-24T15:02:00.000Z"),
  },
  {
    id: "AL-900",
    actorUserId: "U-ADM-1",
    actorRole: "admin",
    actionType: "PROGRAM_REJECTED",
    targetEntity: "ProgramRoadmap",
    targetId: "PR-28",
    ipAddress: "156.203.11.4",
    createdAt: iso("2026-12-24T12:44:00.000Z"),
  },
  {
    id: "AL-899",
    actorUserId: "U-MON-1",
    actorRole: "personal_monitor",
    actionType: "PAYOUT_METHOD_UPDATED",
    targetEntity: "MentorMonitorProfile",
    targetId: "SP-90",
    ipAddress: "41.32.190.7",
    createdAt: iso("2026-12-23T19:15:00.000Z"),
  },
  {
    id: "AL-898",
    actorUserId: "U-ADM-1",
    actorRole: "admin",
    actionType: "PAYOUT_SETTLED",
    targetEntity: "MonitorPayoutRequest",
    targetId: "PO-75",
    ipAddress: "156.203.11.4",
    createdAt: iso("2026-12-23T10:05:00.000Z"),
  },
];

export const demoDisputes: DisputeSummary[] = [
  {
    id: "DS-12",
    bookingId: "BK-4410",
    studentUserId: "U-STU-4",
    monitorUserId: "U-MON-2",
    reasonCategory: "no_show",
    description: "The monitor did not join the session and did not reschedule.",
    status: "open",
    createdAt: iso("2026-12-24T09:10:00.000Z"),
  },
  {
    id: "DS-11",
    bookingId: "BK-4392",
    studentUserId: "U-STU-9",
    monitorUserId: "U-MON-3",
    reasonCategory: "service_quality",
    description: "Session ended after 15 minutes and the follow-up notes never arrived.",
    status: "under_review",
    createdAt: iso("2026-12-22T17:35:00.000Z"),
  },
  {
    id: "DS-10",
    bookingId: "BK-4371",
    studentUserId: "U-STU-2",
    monitorUserId: "U-MON-1",
    reasonCategory: "billing",
    description: "Charged twice for the same monthly follow-up.",
    status: "resolved",
    resolutionOutcome: "refund_student",
    resolutionNotes: "Duplicate charge confirmed against the ledger; full refund issued.",
    createdAt: iso("2026-12-19T13:05:00.000Z"),
  },
];

export const demoUsers: SessionUser[] = [
  demoAdmin,
  demoMonitor,
  demoStudent,
  {
    id: "U-STU-2",
    role: "student",
    firstName: "Omar",
    lastName: "Zaki",
    email: "omar.zaki@example.com",
    username: "omar.zaki",
    phoneNumber: "+201000000021",
    emailVerified: true,
    accountStatus: "active",
    preferredLocale: "ar",
    selectedTrack: "Backend",
  },
  {
    id: "U-MON-2",
    role: "personal_monitor",
    firstName: "Mostafa",
    lastName: "Adel",
    email: "mostafa.adel@example.com",
    username: "mostafa.adel",
    phoneNumber: "+201000000022",
    emailVerified: true,
    accountStatus: "suspended",
    preferredLocale: "en",
    staffApprovalStatus: "approved",
  },
  {
    id: "U-201",
    role: "mentor",
    firstName: "Karim",
    lastName: "Mansour",
    email: "karim.mansour@example.com",
    username: "karim.mansour",
    phoneNumber: "+201000000011",
    emailVerified: true,
    accountStatus: "pending_approval",
    preferredLocale: "ar",
    staffApprovalStatus: "pending",
  },
];

/* ------------------------------------------------------------------ monitor */

export const demoMonitorSummary: MonitorDashboardSummary = {
  walletAvailableBalance: 12_400,
  walletEscrowPendingBalance: 3_600,
  payoutMethodConfigured: true,
  activeListingsCount: 1,
  bookingsByStatus: { confirmed: 3, delivered: 1, completed: 26, cancelled: 2 },
  pendingWithdrawalsCount: 1,
  averageRating: 4.7,
  reviewCount: 23,
};

export const demoListing: MonitorListing = {
  id: "LS-58",
  monitorUserId: "U-MON-1",
  serviceType: "monthly_followup",
  title: "Monthly follow-up for front-end students",
  description:
    "Two 45-minute sessions a month on the student's own codebase: review, pair on the hard part, then a written plan for the next two weeks.",
  specializations: ["React", "TypeScript", "Interview prep"],
  priceAmount: 900,
  currency: "EGP",
  sessionDurationMinutes: 45,
  availabilitySchedule: [
    { dayOfWeek: 1, startTimeUtc: "14:00", endTimeUtc: "18:00" },
    { dayOfWeek: 3, startTimeUtc: "14:00", endTimeUtc: "18:00" },
    { dayOfWeek: 6, startTimeUtc: "09:00", endTimeUtc: "12:00" },
  ],
  isActive: true,
  createdAt: iso("2026-11-30T10:00:00.000Z"),
  updatedAt: iso("2026-12-20T16:25:00.000Z"),
};

export const demoBookings: MonitorBooking[] = [
  {
    id: "BK-4512",
    studentUserId: "U-STU-7",
    monitorUserId: "U-MON-1",
    listingId: "LS-58",
    priceSnapshotAmount: 900,
    currency: "EGP",
    scheduledStartAt: iso("2026-12-25T16:00:00.000Z"),
    scheduledEndAt: iso("2026-12-25T16:45:00.000Z"),
    meetingUrl: "https://meet.google.com/tbw-sess-one",
    status: "confirmed",
    holdExpiresAt: null,
    paymentId: "PAY-9001",
    confirmedAt: iso("2026-12-20T09:12:00.000Z"),
    deliveredAt: null,
    completedAt: null,
    createdAt: iso("2026-12-20T09:05:00.000Z"),
    updatedAt: iso("2026-12-20T09:12:00.000Z"),
  },
  {
    id: "BK-4508",
    studentUserId: "U-STU-4",
    monitorUserId: "U-MON-1",
    listingId: "LS-58",
    priceSnapshotAmount: 900,
    currency: "EGP",
    scheduledStartAt: iso("2026-12-24T15:00:00.000Z"),
    scheduledEndAt: iso("2026-12-24T15:45:00.000Z"),
    meetingUrl: "https://meet.google.com/tbw-sess-two",
    status: "delivered",
    holdExpiresAt: null,
    paymentId: "PAY-8987",
    confirmedAt: iso("2026-12-18T11:30:00.000Z"),
    deliveredAt: iso("2026-12-24T15:50:00.000Z"),
    completedAt: null,
    createdAt: iso("2026-12-18T11:22:00.000Z"),
    updatedAt: iso("2026-12-24T15:50:00.000Z"),
  },
  {
    id: "BK-4491",
    studentUserId: "U-STU-2",
    monitorUserId: "U-MON-1",
    listingId: "LS-58",
    priceSnapshotAmount: 900,
    currency: "EGP",
    scheduledStartAt: iso("2026-12-27T10:00:00.000Z"),
    scheduledEndAt: iso("2026-12-27T10:45:00.000Z"),
    meetingUrl: "",
    status: "pending_payment",
    holdExpiresAt: iso("2026-12-25T12:30:00.000Z"),
    paymentId: null,
    confirmedAt: null,
    deliveredAt: null,
    completedAt: null,
    createdAt: iso("2026-12-25T12:00:00.000Z"),
    updatedAt: iso("2026-12-25T12:00:00.000Z"),
  },
];

export const demoWallet: MonitorWallet = {
  walletAvailableBalance: 12_400,
  walletEscrowPendingBalance: 3_600,
  payoutMethod: "instapay",
  payoutAccountIdentifier: "hana.sabry@instapay",
  payoutAccountHolderName: "Hana Sabry",
  transactions: [
    {
      id: "TX-3301",
      ledgerType: "session_earning",
      amount: 792,
      currency: "EGP",
      createdAt: iso("2026-12-24T15:55:00.000Z"),
      bookingId: "BK-4508",
    },
    {
      id: "TX-3290",
      ledgerType: "session_earning",
      amount: 792,
      currency: "EGP",
      createdAt: iso("2026-12-20T09:12:00.000Z"),
      bookingId: "BK-4512",
    },
    {
      id: "TX-3277",
      ledgerType: "escrow_release",
      amount: 792,
      currency: "EGP",
      createdAt: iso("2026-12-17T08:00:00.000Z"),
    },
    {
      id: "TX-3260",
      ledgerType: "withdrawal",
      amount: -5_000,
      currency: "EGP",
      createdAt: iso("2026-12-12T10:40:00.000Z"),
    },
  ],
  transactionsNextCursor: null,
};

export const demoWithdrawals: PayoutRequest[] = [
  {
    id: "PO-80",
    monitorUserId: "U-MON-1",
    amount: 4_500,
    currency: "EGP",
    payoutMethodSnapshot: "instapay",
    payoutAccountSnapshot: "hana.sabry@instapay",
    payoutHolderSnapshot: "Hana Sabry",
    status: "pending_admin",
    externalTransferRef: null,
    rejectionReason: null,
    createdAt: iso("2026-12-23T18:20:00.000Z"),
    updatedAt: iso("2026-12-23T18:20:00.000Z"),
  },
  {
    id: "PO-74",
    monitorUserId: "U-MON-1",
    amount: 5_000,
    currency: "EGP",
    payoutMethodSnapshot: "instapay",
    payoutAccountSnapshot: "hana.sabry@instapay",
    payoutHolderSnapshot: "Hana Sabry",
    status: "settled",
    externalTransferRef: "INSTA-77120934",
    rejectionReason: null,
    createdAt: iso("2026-12-11T09:05:00.000Z"),
    updatedAt: iso("2026-12-12T10:40:00.000Z"),
  },
];
