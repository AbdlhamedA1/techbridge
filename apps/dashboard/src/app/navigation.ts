import type { IconName } from "@techbridge/ui";

export interface NavItem {
  label: string;
  to: string;
  icon: IconName;
  /** Page not built yet: shown, not clickable, so nobody chases a dead link. */
  soon?: boolean;
}

export interface NavSection {
  label: string;
  items: readonly NavItem[];
}

export const studentNavigation: readonly NavSection[] = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard", to: "/student/dashboard", icon: "grid" },
      { label: "Programs", to: "/student/programs", icon: "book" },
      { label: "Team workspace", to: "/student/workspace/team-aurora", icon: "layout" },
      { label: "Portfolio", to: "/student/portfolio", icon: "box" },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Settings", to: "/student/settings", icon: "settings" },
      { label: "Design system", to: "/design", icon: "palette" },
      // The demo runs both workspaces in one app; this is how a reviewer reaches the other role.
      { label: "Mentor workspace", to: "/mentor/dashboard", icon: "users" },
    ],
  },
];

export const mentorNavigation: readonly NavSection[] = [
  {
    label: "Supervision",
    items: [
      { label: "Dashboard", to: "/mentor/dashboard", icon: "grid" },
      { label: "Tasks", to: "/mentor/tasks", icon: "table" },
      { label: "Teams", to: "/mentor/teams", icon: "users", soon: true },
      { label: "Evaluations", to: "/mentor/evaluations", icon: "sparkles", soon: true },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Settings", to: "/mentor/settings", icon: "settings", soon: true },
      { label: "Design system", to: "/design", icon: "palette" },
      // The demo runs both workspaces in one app; this is how a reviewer reaches the other role.
      { label: "Student workspace", to: "/student/dashboard", icon: "book" },
    ],
  },
];
