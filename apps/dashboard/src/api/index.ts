import {
  ApiError,
  type Application,
  type PortfolioApi,
  type Roadmap,
  type RoadmapApi,
  type StudentPortfolio,
  type Program,
  type ProgramFilters,
  type ProfileInput,
  type StudentApi,
  type StudentOverview,
  type StudentProfile,
  type ProgramsApi,
} from "@techbridge/core";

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
