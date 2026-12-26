import {
  HttpClient,
  agileRoutes,
  authRoutes,
  dashboardRoutes,
  enrollmentRoutes,
  evaluationRoutes,
  portfolioRoutes,
  profileRoutes,
  programRoutes,
  type AiReview,
  type Application,
  type BlockerReport,
  type ChatMessage,
  type MentorApi,
  type MentorDashboard,
  type MentorTasksView,
  type PortfolioApi,
  type Program,
  type ProgramsApi,
  type Roadmap,
  type RoadmapApi,
  type StandupEntry,
  type StudentApi,
  type StudentEvaluationInput,
  type StudentEvaluationResult,
  type StudentOverview,
  type StudentPortfolio,
  type StudentProfile,
  type TeamApi,
  type TeamWorkspace,
  type WorkItem,
} from "@techbridge/core";

import { apiConfig } from "./layer";

/**
 * HTTP adapters for the six APIs that until now existed only as demo objects.
 *
 * They implement the same ports as the demo module, so a screen moves from
 * fixtures to the real service without a line changing in the screen: the
 * choice is made once per API in `index.ts`.
 *
 * Everything goes through the shared client, so cookies, the `Accept-Language`
 * header, problem envelopes and the refresh-on-401 path behave exactly as they
 * already do for session, admin, monitor and the assistant.
 */

const client = new HttpClient({
  baseUrl: apiConfig.baseUrl,
  locale: () => document.documentElement.lang || "en",
  onAuthLost: () => window.dispatchEvent(new Event("techbridge:auth-lost")),
});

/** A collection may come back bare or wrapped in `{ items }`; read both. */
function toItems<T>(value: T[] | { items: T[] }): T[] {
  return Array.isArray(value) ? value : value.items;
}

/**
 * Routes this front end needs that the backend has not published yet. Naming
 * them here, once, means the day they land this file is the only place that
 * changes — and ERRORS.md records each one as an open question.
 */
const pendingRoutes = {
  githubLink: "/users/me/student-profile/github",
  roadmap: (programId: string): string => `/programs/${encodeURIComponent(programId)}/roadmap`,
  teamWorkspace: (teamId: string): string => `/teams/${encodeURIComponent(teamId)}/workspace`,
  teamStandup: (teamId: string): string => `/teams/${encodeURIComponent(teamId)}/standups`,
  teamReview: (teamId: string): string => `/teams/${encodeURIComponent(teamId)}/ai-reviews`,
  teamMessages: (teamId: string): string => `/teams/${encodeURIComponent(teamId)}/chat/messages`,
  mentorTasks: "/dashboards/mentor/tasks",
} as const;

export const httpStudentApi: StudentApi = {
  overview: () => client.get<StudentOverview>(dashboardRoutes.student),

  updateProfile: (input) =>
    client.patch<StudentProfile>(profileRoutes.myStudentProfile, {
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
    }),

  linkGithub: (username) => client.post<StudentProfile>(pendingRoutes.githubLink, { username }),

  unlinkGithub: () => client.delete<StudentProfile>(pendingRoutes.githubLink),

  changePassword: async (input) => {
    await client.post<void>(authRoutes.changePassword, {
      currentPassword: input.currentPassword,
      newPassword: input.newPassword,
    });
  },
};

export const httpProgramsApi: ProgramsApi = {
  async list(filters) {
    const page = await client.get<Program[] | { items: Program[] }>(programRoutes.list, {
      query: { q: filters.query, track: filters.track, level: filters.level },
    });
    return toItems(page);
  },

  async myApplications() {
    const page = await client.get<Application[] | { items: Application[] }>(enrollmentRoutes.mine);
    return toItems(page);
  },

  apply: (programId) => client.post<Application>(enrollmentRoutes.apply, { programId }),
};

export const httpRoadmapApi: RoadmapApi = {
  get: (programId) => client.get<Roadmap>(pendingRoutes.roadmap(programId)),
};

export const httpPortfolioApi: PortfolioApi = {
  get: () => client.get<StudentPortfolio>(portfolioRoutes.mine),
};

export const httpTeamApi: TeamApi = {
  /**
   * One aggregate call for the whole workspace: the board, the sprint, the
   * standups, the pull requests and the chat are one screen, so they should
   * cost one request rather than six.
   */
  get: (teamId) => client.get<TeamWorkspace>(pendingRoutes.teamWorkspace(teamId)),

  createTask: (input) =>
    client.post<WorkItem>(agileRoutes.workItems(input.teamId), {
      title: input.title,
      column: input.column,
      priority: input.priority,
      assigneeId: input.assigneeId,
      points: input.points,
      storyId: input.storyId,
    }),

  moveTask: (input) =>
    client.patch<WorkItem>(agileRoutes.workItemStatus(input.teamId, input.taskId), {
      column: input.column,
    }),

  reportBlocker: (input) =>
    client.post<BlockerReport>(agileRoutes.blocker(input.teamId, input.taskId), {
      description: input.description,
      impact: input.impact,
    }),

  submitStandup: (input) =>
    client.post<StandupEntry>(pendingRoutes.teamStandup(input.teamId), {
      yesterday: input.yesterday,
      today: input.today,
      blockers: input.blockers,
    }),

  runAiReview: (input) =>
    client.post<AiReview>(pendingRoutes.teamReview(input.teamId), { prNumber: input.prNumber }),

  sendMessage: (input) =>
    client.post<ChatMessage>(pendingRoutes.teamMessages(input.teamId), {
      body: input.body,
      kind: input.kind,
    }),
};

export const httpMentorApi: MentorApi = {
  dashboard: () => client.get<MentorDashboard>(dashboardRoutes.mentor),

  tasks: (input) =>
    client.get<MentorTasksView>(pendingRoutes.mentorTasks, { query: { teamId: input?.teamId } }),

  evaluateStudent: (input: StudentEvaluationInput) =>
    client.post<StudentEvaluationResult>(evaluationRoutes.submit, input),
};
