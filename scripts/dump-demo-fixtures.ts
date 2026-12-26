import { demoAdmin, demoMonitor, demoStudent } from "@techbridge/core";
import {
  mentorApi,
  portfolioApi,
  programsApi,
  roadmapApi,
  studentApi,
  teamApi,
} from "../apps/dashboard/src/api/index";

async function main() {
  const out: Record<string, unknown> = {};
  const put = async (key: string, load: () => Promise<unknown>) => {
    try {
      out[key] = await load();
    } catch (e) {
      out[key] = { __error: e instanceof Error ? e.message : String(e) };
    }
  };
  await put("/dashboards/student", () => studentApi.overview());
  await put("/programs", () => programsApi.list({ track: "all", level: "all", query: "" }));
  await put("/enrollments/me", () => programsApi.myApplications());
  await put("/portfolios/me", () => portfolioApi.get());
  await put("/dashboards/mentor", () => mentorApi.dashboard());
  await put("/dashboards/mentor/tasks", () => mentorApi.tasks({}));
  await put("/teams/team-aurora/workspace", () => teamApi.get("team-aurora"));
  const programs = out["/programs"];
  if (Array.isArray(programs) && programs.length > 0) {
    const id = (programs[0] as { id: string }).id;
    await put(`/programs/${id}/roadmap`, () => roadmapApi.get(id));
  }
  out["__users"] = {
    student: demoStudent,
    mentor: {
      ...demoAdmin,
      id: "U-MEN-1",
      role: "mentor",
      firstName: "Karim",
      lastName: "Fahmy",
      email: "karim.fahmy@techbridge.local",
      username: "karim.fahmy",
    },
    admin: demoAdmin,
    monitor: demoMonitor,
  };
  console.log(JSON.stringify(out));
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
