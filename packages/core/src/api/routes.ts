/**
 * Every path the front end calls, copied from the backend controllers. The
 * client never builds a URL from a string literal anywhere else, so a route
 * rename is a one-line change here and a TypeScript error at the call site.
 *
 * All paths are relative to the `/api/v1` base (see `normalizeBaseUrl`).
 */

const id = (value: string): string => encodeURIComponent(value);

export const authRoutes = {
  registerStudent: "/auth/register/student",
  registerStaff: "/auth/register/staff",
  verifyEmail: "/auth/verify-email",
  login: "/auth/login",
  refresh: "/auth/refresh",
  logout: "/auth/logout",
  logoutAll: "/auth/logout-all",
  resendVerification: "/auth/resend-verification",
  changePassword: "/auth/change-password",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
  me: "/auth/me",
  deletionRequest: "/auth/privacy/deletion-request",
} as const;

export const profileRoutes = {
  myStudentProfile: "/users/me/student-profile",
  myStaffProfile: "/users/me/staff-profile",
  myCv: "/users/me/cv",
  publicMentorProfile: (mentorUserId: string): string => `/mentors/${id(mentorUserId)}/public-profile`,
} as const;

export const programRoutes = {
  list: "/programs",
  mine: "/programs/mine",
  detail: (programId: string): string => `/programs/${id(programId)}`,
  create: "/programs",
  update: (programId: string): string => `/programs/${id(programId)}`,
  submit: (programId: string): string => `/programs/${id(programId)}/submit`,
  roster: (programId: string): string => `/programs/${id(programId)}/enrollments`,
} as const;

export const enrollmentRoutes = {
  apply: "/enrollments",
  mine: "/enrollments/me",
  programApplications: (programId: string): string => `/enrollments/programs/${id(programId)}/applications`,
  accept: (enrollmentId: string): string => `/enrollments/${id(enrollmentId)}/accept`,
  reject: (enrollmentId: string): string => `/enrollments/${id(enrollmentId)}/reject`,
  withdraw: (enrollmentId: string): string => `/enrollments/${id(enrollmentId)}/withdraw`,
} as const;

export const teamRoutes = {
  create: "/teams",
  mine: "/teams/me",
  detail: (teamId: string): string => `/teams/${id(teamId)}`,
  members: (teamId: string): string => `/teams/${id(teamId)}/members`,
} as const;

export const agileRoutes = {
  sprints: (teamId: string): string => `/teams/${id(teamId)}/sprints`,
  sprintGoal: (teamId: string, sprintId: string): string =>
    `/teams/${id(teamId)}/sprints/${id(sprintId)}/goal`,
  activateSprint: (teamId: string, sprintId: string): string =>
    `/teams/${id(teamId)}/sprints/${id(sprintId)}/activate`,
  closeSprintReview: (teamId: string, sprintId: string): string =>
    `/teams/${id(teamId)}/sprints/${id(sprintId)}/review-close`,
  workItems: (teamId: string): string => `/teams/${id(teamId)}/work-items`,
  workItemStatus: (teamId: string, workItemId: string): string =>
    `/teams/${id(teamId)}/work-items/${id(workItemId)}/status`,
  workItemDependencies: (teamId: string, workItemId: string): string =>
    `/teams/${id(teamId)}/work-items/${id(workItemId)}/dependencies`,
  blocker: (teamId: string, workItemId: string): string =>
    `/teams/${id(teamId)}/work-items/${id(workItemId)}/blocker`,
  resolveBlocker: (teamId: string, workItemId: string): string =>
    `/teams/${id(teamId)}/work-items/${id(workItemId)}/blocker/resolve`,
  standups: (teamId: string, sprintId: string): string =>
    `/teams/${id(teamId)}/sprints/${id(sprintId)}/standups`,
  absences: (teamId: string, sprintId: string): string =>
    `/teams/${id(teamId)}/sprints/${id(sprintId)}/absences`,
  retrospective: (teamId: string, sprintId: string): string =>
    `/teams/${id(teamId)}/sprints/${id(sprintId)}/retrospective`,
} as const;

export const evaluationRoutes = {
  rubrics: "/evaluations/rubrics",
  programRubrics: (programId: string): string => `/evaluations/programs/${id(programId)}/rubrics`,
  submit: "/evaluations/submissions",
  mine: "/evaluations/submissions/me",
  programSubmissions: (programId: string): string =>
    `/evaluations/programs/${id(programId)}/submissions`,
  approve: (evaluationId: string): string => `/evaluations/submissions/${id(evaluationId)}/approve`,
  tasksCompleted: (enrollmentId: string): string =>
    `/evaluations/enrollments/${id(enrollmentId)}/tasks-completed`,
} as const;

export const portfolioRoutes = {
  mine: "/portfolios/me",
  public: (usernameSlug: string): string => `/portfolios/${id(usernameSlug)}`,
  issueCertificate: "/certificates/issue",
  certificateDownloadUrl: (certificateId: string): string =>
    `/certificates/${id(certificateId)}/download-url`,
  verifyCertificate: (verificationCode: string): string =>
    `/certificates/verify/${id(verificationCode)}`,
  revokeCertificate: (certificateId: string): string =>
    `/admin/certificates/${id(certificateId)}/revoke`,
} as const;

export const notificationRoutes = {
  list: "/notifications",
  read: (notificationId: string): string => `/notifications/${id(notificationId)}/read`,
  broadcasts: "/broadcasts",
  publishBroadcast: "/admin/broadcasts",
} as const;

export const dashboardRoutes = {
  student: "/dashboards/student",
  mentor: "/dashboards/mentor",
  monitor: "/dashboards/monitor",
  adminOverview: "/admin/analytics/overview",
} as const;

export const adminRoutes = {
  users: "/admin/users",
  pendingStaff: "/admin/staff/pending",
  staffCvUrl: (profileId: string): string => `/admin/staff/${id(profileId)}/cv-url`,
  approveStaff: (profileId: string): string => `/admin/staff/${id(profileId)}/approve`,
  rejectStaff: (profileId: string): string => `/admin/staff/${id(profileId)}/reject`,
  suspendUser: (userId: string): string => `/admin/users/${id(userId)}/suspend`,
  reactivateUser: (userId: string): string => `/admin/users/${id(userId)}/reactivate`,
  auditLogs: "/admin/audit-logs",
  pendingPrograms: "/admin/programs/pending",
  approveProgram: (programId: string): string => `/admin/programs/${id(programId)}/approve`,
  rejectProgram: (programId: string): string => `/admin/programs/${id(programId)}/reject`,
  programPricing: (programId: string): string => `/admin/programs/${id(programId)}/pricing`,
  commercePolicy: "/admin/commerce-policy",
  refundEnrollment: (enrollmentId: string): string =>
    `/admin/enrollments/${id(enrollmentId)}/refund`,
  pendingPayouts: "/admin/payouts/pending",
  settlePayout: (payoutId: string): string => `/admin/payouts/${id(payoutId)}/settle`,
  rejectPayout: (payoutId: string): string => `/admin/payouts/${id(payoutId)}/reject`,
  resolveDispute: (disputeId: string): string => `/admin/disputes/${id(disputeId)}/resolve`,
  moderateReview: (reviewId: string): string => `/admin/reviews/${id(reviewId)}/moderate`,
} as const;

export const monitorRoutes = {
  marketplace: "/monitors/marketplace",
  listings: "/monitors/listings",
  listing: (listingId: string): string => `/monitors/listings/${id(listingId)}`,
  bookings: "/monitors/bookings",
  myBookings: "/monitors/bookings/me",
  meetUrl: (bookingId: string): string => `/monitors/bookings/${id(bookingId)}/meet-url`,
  deliver: (bookingId: string): string => `/monitors/bookings/${id(bookingId)}/deliver`,
  confirmComplete: (bookingId: string): string => `/monitors/bookings/${id(bookingId)}/confirm-complete`,
  cancel: (bookingId: string): string => `/monitors/bookings/${id(bookingId)}/cancel`,
  renewSubscription: (bookingId: string): string =>
    `/monitors/bookings/${id(bookingId)}/renew-subscription`,
  wallet: "/monitors/wallet/me",
  payoutMethod: "/monitors/wallet/payout-method",
  withdrawals: "/monitors/wallet/withdrawals",
} as const;

export const disputeRoutes = {
  open: "/disputes",
  list: "/disputes",
  reviews: "/reviews",
  targetReviews: (targetUserId: string): string => `/reviews/targets/${id(targetUserId)}`,
} as const;

/**
 * The assistant. One thread per conversation, one send per turn; the reply is
 * returned by the POST so the screen has nothing to poll.
 */
export const aiChatRoutes = {
  bootstrap: "/ai/chat/bootstrap",
  conversations: "/ai/chat/conversations",
  conversation: (conversationId: string): string =>
    `/ai/chat/conversations/${id(conversationId)}`,
  messages: "/ai/chat/messages",
} as const;
