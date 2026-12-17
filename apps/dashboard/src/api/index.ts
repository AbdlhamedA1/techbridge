import {
  ApiError,
  type AiReview,
  type Application,
  type BlockerReport,
  type ChatMessage,
  type PortfolioApi,
  type Roadmap,
  type RoadmapApi,
  type StandupEntry,
  type StudentPortfolio,
  type Program,
  type ProgramFilters,
  type ProfileInput,
  type StudentApi,
  type StudentOverview,
  type StudentProfile,
  type ProgramsApi,
  type TeamApi,
  type TeamWorkspace,
  type WorkItem,
} from "@techbridge/core";

import { demoTeam } from "./mock/team";
import {
  demoApplications,
  demoMeetings,
  demoNotes,
  demoPortfolio,
  demoProfile,
  demoPrograms,
  demoRoadmap,
  demoTasks,
} from "./mock/data";
import { delay, scenario } from "./mock/scenario";

/**
 * Demo implementations of the shared contracts in @techbridge/core.
 * Every response is labelled demo data in the UI; swap these objects for HTTP
 * clients when the backend lands and no screen changes.
 */

let profile: StudentProfile = { ...demoProfile };
let applications: Application[] = [...demoApplications];

/** The signed-in student inside the demo team. */
const CURRENT_MEMBER_ID = "M-1";
/** Standup cut-off, 10:00 in the team's timezone (08:00 UTC). */
const STANDUP_CUTOFF_UTC_HOUR = 8;

const clone = <T>(value: T): T => structuredClone(value);

const team: TeamWorkspace = clone(demoTeam);

function guard(): void {
  if (scenario() === "error") {
    throw new ApiError("The service did not answer. This is the error state.", 503);
  }
}

export const studentApi: StudentApi = {
  async overview(): Promise<StudentOverview> {
    await delay();
    guard();

    return {
      profile,
      sprint: {
        id: "S-04",
        name: "Sprint 04 · Booking flow",
        goal: "A patient can book, reschedule and cancel an appointment end to end.",
        dayOfSprint: 6,
        sprintLengthDays: 14,
        teamName: "Team Aurora",
      },
      tasks: scenario() === "empty" ? [] : demoTasks,
      meetings: scenario() === "empty" ? [] : demoMeetings,
      mentorNotes: scenario() === "empty" ? [] : demoNotes,
      aiSummary: {
        body:
          "You are six days into the sprint with two tasks left before review. The slot picker is the risky one: it is the only task touching both the API and the keyboard flow, and the mentor flagged the validation split yesterday. Standup at 10:00 is the place to raise it.",
        sources: ["Sprint 04 board", "Mentor note · 16 Dec", "Task T-128"],
        generatedAt: "2026-12-17T06:40:00.000Z",
      },
    };
  },

  async updateProfile(input: ProfileInput): Promise<StudentProfile> {
    await delay(300);
    guard();
    profile = { ...profile, ...input };
    return profile;
  },

  async linkGithub(username: string): Promise<StudentProfile> {
    await delay(300);
    guard();
    profile = { ...profile, githubLogin: username.replace(/^@/, "") };
    return profile;
  },

  async unlinkGithub(): Promise<StudentProfile> {
    await delay(300);
    guard();
    profile = { ...profile, githubLogin: null };
    return profile;
  },

  async changePassword(): Promise<void> {
    await delay(300);
    guard();
  },
};

export const programsApi: ProgramsApi = {
  async list(filters: ProgramFilters): Promise<Program[]> {
    await delay();
    guard();
    if (scenario() === "empty") return [];

    return demoPrograms.filter((program) => {
      const trackMatches = !filters.track || filters.track === "all" || program.track === filters.track;
      const levelMatches = !filters.level || filters.level === "all" || program.level === filters.level;
      const query = filters.query?.trim().toLowerCase() ?? "";
      const queryMatches =
        query.length === 0 ||
        program.title.toLowerCase().includes(query) ||
        program.summary.toLowerCase().includes(query);
      return trackMatches && levelMatches && queryMatches;
    });
  },

  async myApplications(): Promise<Application[]> {
    await delay();
    guard();
    if (scenario() === "empty") return [];
    return applications;
  },

  async apply(programId: string): Promise<Application> {
    await delay(500);
    guard();

    const program = demoPrograms.find((item) => item.id === programId);
    if (!program) {
      throw new ApiError("That program no longer exists.", 404);
    }

    const existing = applications.find((item) => item.programId === programId);
    if (existing) {
      throw new ApiError("You already applied to this program.", 409);
    }

    const application: Application = {
      id: `A-${applications.length + 1}`,
      programId,
      programTitle: program.title,
      track: program.track,
      status: "submitted",
      submittedAt: new Date().toISOString(),
    };
    applications = [application, ...applications];
    return application;
  },
};

export const roadmapApi: RoadmapApi = {
  async get(programId: string): Promise<Roadmap> {
    await delay();
    guard();

    const program = demoPrograms.find((item) => item.id === programId);
    if (!program) {
      throw new ApiError("That program no longer exists.", 404);
    }

    return {
      ...demoRoadmap,
      programId: program.id,
      programTitle: program.title,
      track: program.track,
      steps: scenario() === "empty" ? [] : demoRoadmap.steps,
    };
  },
};

export const portfolioApi: PortfolioApi = {
  async get(): Promise<StudentPortfolio> {
    await delay();
    guard();
    if (scenario() === "empty") {
      return { items: [], certificates: [], evaluations: [] };
    }
    return demoPortfolio;
  },
};

/**
 * The team workspace. The rules the server owns are enforced here too, so the
 * demo refuses the same moves the real API will: no manual move to Done, no
 * move while a card is blocked, and one AI review per pull request.
 */
export const teamApi: TeamApi = {
  async get(teamId: string): Promise<TeamWorkspace> {
    await delay();
    guard();

    if (teamId !== team.id) {
      throw new ApiError("That team does not exist, or you are not a member of it.", 404);
    }

    if (scenario() === "empty") {
      // The team and the sprint exist; nothing has been created inside them yet.
      return {
        ...clone(team),
        board: [],
        backlog: [],
        standups: [],
        pullRequests: [],
        deliverables: [],
        chat: [],
        meetings: [],
        blockers: [],
      };
    }

    return clone(team);
  },

  async createTask({ title, column, priority, assigneeId, points, storyId }): Promise<WorkItem> {
    await delay(400);
    guard();

    if (title.trim().length < 3) {
      throw new ApiError("Give the task a title of at least three characters.", 422);
    }

    const nextId = Math.max(...team.board.map((task) => Number(task.id.replace("T-", "")))) + 1;
    const item: WorkItem = {
      id: `T-${nextId}`,
      title: title.trim(),
      column,
      priority,
      assigneeId: assigneeId ?? CURRENT_MEMBER_ID,
      points: points ?? 3,
      storyId,
    };

    team.board = [item, ...team.board];
    return clone(item);
  },

  async moveTask({ taskId, column }): Promise<WorkItem> {
    await delay(400);
    guard();

    const item = team.board.find((task) => task.id === taskId);
    if (!item) {
      throw new ApiError("That task is not on this board.", 404);
    }
    if (column === "done") {
      throw new ApiError("Only a merged pull request or a mentor override moves a task to Done.", 409);
    }
    if (item.blocked) {
      throw new ApiError(`${item.id} is blocked: ${item.blockedBy ?? "a dependency is open"}.`, 409);
    }

    item.column = column;
    return clone(item);
  },

  async reportBlocker({ taskId, description, impact }): Promise<BlockerReport> {
    await delay(500);
    guard();

    const item = team.board.find((task) => task.id === taskId);
    if (!item) {
      throw new ApiError("That task is not on this board.", 404);
    }

    const report: BlockerReport = {
      id: `B-${team.blockers.length + 1}`,
      taskId,
      reportedById: CURRENT_MEMBER_ID,
      description,
      impact: impact?.trim() ? impact : undefined,
      createdAt: new Date().toISOString(),
    };

    team.blockers = [report, ...team.blockers];
    item.blocked = true;
    item.blockedBy = description;
    return clone(report);
  },

  async submitStandup({ yesterday, today, blockers }): Promise<StandupEntry> {
    await delay(500);
    guard();

    const submittedAt = new Date();
    const entry: StandupEntry = {
      id: `SU-${team.standups.length + 1}`,
      memberId: CURRENT_MEMBER_ID,
      yesterday,
      today,
      blockers,
      submittedAt: submittedAt.toISOString(),
      late: submittedAt.getUTCHours() >= STANDUP_CUTOFF_UTC_HOUR,
    };

    // One standup per person per day: a resubmission replaces the earlier one.
    team.standups = [entry, ...team.standups.filter((item) => item.memberId !== CURRENT_MEMBER_ID)];
    return clone(entry);
  },

  async runAiReview({ prNumber }): Promise<AiReview> {
    await delay(900);
    guard();

    const pullRequest = team.pullRequests.find((item) => item.number === prNumber);
    if (!pullRequest) {
      throw new ApiError("That pull request is not in this repository.", 404);
    }
    if (pullRequest.aiReview.status === "ready") {
      return clone(pullRequest.aiReview);
    }
    if (team.aiReviewQuota.usedToday >= team.aiReviewQuota.limitPerDay) {
      throw new ApiError("Today's AI review quota is used up. It resets tomorrow.", 429);
    }

    const file = `src/features/booking/${pullRequest.branch.replace("feature/", "")}.tsx`;
    const aiReview: AiReview = {
      status: "ready",
      generatedAt: new Date().toISOString(),
      findings: [
        {
          id: `AI-${prNumber}-1`,
          severity: "warning",
          path: file,
          line: 42,
          body: "The new branch has no test for its failure path. Add one before this merges.",
        },
        {
          id: `AI-${prNumber}-2`,
          severity: "info",
          path: file,
          line: 88,
          body: "A string repeated in two places can move into the existing copy module.",
        },
      ],
    };

    pullRequest.aiReview = aiReview;
    team.aiReviewQuota = { ...team.aiReviewQuota, usedToday: team.aiReviewQuota.usedToday + 1 };
    return clone(aiReview);
  },

  async sendMessage({ body, kind }): Promise<ChatMessage> {
    await delay(300);
    guard();

    const message: ChatMessage = {
      id: `CH-${team.chat.length + 1}`,
      authorId: CURRENT_MEMBER_ID,
      body,
      createdAt: new Date().toISOString(),
      kind: kind ?? "text",
    };

    team.chat = [...team.chat, message];
    return clone(message);
  },
};
