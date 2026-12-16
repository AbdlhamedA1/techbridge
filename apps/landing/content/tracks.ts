import type { CardTone } from "@techbridge/ui";

/** Launch tracks, per PRD BR-003. Adding a track here is the only change needed. */
export interface Track {
  slug: "frontend" | "backend" | "cyber-security";
  name: string;
  tagline: string;
  description: string;
  skills: readonly string[];
  tone: Extract<CardTone, "lilac" | "pink" | "blue" | "yellow">;
}

export const tracks: readonly Track[] = [
  {
    slug: "frontend",
    name: "Frontend",
    tagline: "Interfaces people actually use",
    description:
      "Build accessible, responsive product surfaces in a team that ships every sprint. Design system first, then features, then performance budgets.",
    skills: ["React", "TypeScript", "Design systems", "Accessibility"],
    tone: "lilac",
  },
  {
    slug: "backend",
    name: "Backend",
    tagline: "APIs, data and the rules behind them",
    description:
      "Model the domain, design the endpoints, and keep the data honest. You will work against real acceptance criteria and review each other's pull requests.",
    skills: ["Node.js", "PostgreSQL", "REST APIs", "Testing"],
    tone: "pink",
  },
  {
    slug: "cyber-security",
    name: "Cyber Security",
    tagline: "Find it before someone else does",
    description:
      "Threat modelling, secure defaults and hands-on review of the code the other teams write. Security work is a deliverable here, not an afterthought.",
    skills: ["Threat modelling", "OWASP", "Secure review", "Incident write-ups"],
    tone: "blue",
  },
];
