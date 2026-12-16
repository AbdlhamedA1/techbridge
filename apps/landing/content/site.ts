import type { IconName } from "@techbridge/ui";

export const site = {
  name: "TechBridge",
  tagline: "Practical training for student teams",
  description:
    "TechBridge gives student teams a real project workflow: sprints, GitHub reviews, mentors and verifiable certificates, in one place.",
  nav: [
    { label: "Tracks", href: "#tracks" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Features", href: "#features" },
    { label: "Intro videos", href: "#videos" },
  ],
} as const;

export interface Feature {
  icon: IconName;
  title: string;
  description: string;
}

/** Platform features, restricted to what the PRD confirms exists. */
export const features: readonly Feature[] = [
  {
    icon: "layout",
    title: "Agile team workspace",
    description:
      "Sprint board, backlog and standups in one place. Your team plans the work the way real teams do.",
  },
  {
    icon: "github",
    title: "GitHub code review",
    description:
      "Connect a repository and every pull request lands in the workspace with the review that followed it.",
  },
  {
    icon: "users",
    title: "Mentor supervision",
    description:
      "An approved mentor reviews your sprints, grades your submissions and answers questions in the team chat.",
  },
  {
    icon: "sparkles",
    title: "AI assistant",
    description:
      "A grounded assistant that answers from your program's material and points to the source it used.",
  },
  {
    icon: "check",
    title: "Verifiable certificates",
    description:
      "Finish a program and get a certificate backed by the work you actually shipped, not a quiz score.",
  },
  {
    icon: "book",
    title: "Portfolio that travels",
    description:
      "Your projects, reviews and evaluations collected in one profile you can send to an employer.",
  },
];

export interface Step {
  number: string;
  title: string;
  description: string;
}

export const steps: readonly Step[] = [
  {
    number: "01",
    title: "Pick a track and enroll",
    description:
      "Choose Frontend, Backend or Cyber Security. Each program runs as a cohort with a defined roadmap and live sessions.",
  },
  {
    number: "02",
    title: "Join a team and run sprints",
    description:
      "You are placed in a team with a mentor and a client brief. Two-week sprints, standups, reviews and a demo at the end.",
  },
  {
    number: "03",
    title: "Ship, get reviewed, get certified",
    description:
      "Your pull requests, reviews and evaluations build your portfolio. Finish the program and the certificate is yours.",
  },
];
