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

type Workspace = "student" | "mentor" | "admin" | "monitor";

const WORKSPACES: Record<Workspace, { label: string; to: string; icon: IconName }> = {
  student: { label: "Student workspace", to: "/student/dashboard", icon: "book" },
  mentor: { label: "Mentor workspace", to: "/mentor/dashboard", icon: "users" },
  admin: { label: "Admin console", to: "/admin/overview", icon: "sliders" },
  monitor: { label: "Personal monitor", to: "/monitor/dashboard", icon: "calendar" },
};

/**
 * The demo runs every workspace in one app, so a reviewer can reach the others
 * from any sidebar. In production each role sees only its own workspace; the
 * role gate in `ProtectedRoute` is what enforces that.
 */
function switcher(current: Workspace): NavItem[] {
  return (Object.keys(WORKSPACES) as Workspace[])
    .filter((workspace) => workspace !== current)
    .map((workspace) => ({
      label: WORKSPACES[workspace].label,
      to: WORKSPACES[workspace].to,
      icon: WORKSPACES[workspace].icon,
    }));
}

const designSystem: NavItem[] = import.meta.env.DEV
  ? [{ label: "Design system", to: "/design", icon: "palette" }]
  : [];

export const studentNavigation: readonly NavSection[] = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard", to: "/student/dashboard", icon: "grid" },
      { label: "Programs", to: "/student/programs", icon: "book" },
      { label: "Team workspace", to: "/student/workspace/team-aurora", icon: "layout" },
      { label: "Portfolio", to: "/student/portfolio", icon: "box" },
      { label: "AI assistant", to: "/chat", icon: "sparkles" },
    ],
  },
  {
    label: "Account",
    items: [{ label: "Settings", to: "/student/settings", icon: "settings" }],
  },
  { label: "Demo", items: [...switcher("student"), ...designSystem] },
];

export const mentorNavigation: readonly NavSection[] = [
  {
    label: "Supervision",
    items: [
      { label: "Dashboard", to: "/mentor/dashboard", icon: "grid" },
      { label: "Tasks", to: "/mentor/tasks", icon: "table" },
      { label: "AI assistant", to: "/chat", icon: "sparkles" },
      { label: "Teams", to: "/mentor/teams", icon: "users", soon: true },
      { label: "Evaluations", to: "/mentor/evaluations", icon: "sparkles", soon: true },
    ],
  },
  {
    label: "Account",
    items: [{ label: "Settings", to: "/mentor/settings", icon: "settings", soon: true }],
  },
  { label: "Demo", items: [...switcher("mentor"), ...designSystem] },
];

export const adminNavigation: readonly NavSection[] = [
  {
    label: "Operations",
    items: [
      { label: "Overview", to: "/admin/overview", icon: "grid" },
      { label: "Staff approvals", to: "/admin/staff", icon: "users" },
      { label: "Program review", to: "/admin/programs", icon: "book" },
      { label: "Trust & safety", to: "/admin/trust", icon: "flag" },
      { label: "Users & audit", to: "/admin/users", icon: "table" },
      { label: "AI assistant", to: "/chat", icon: "sparkles" },
    ],
  },
  { label: "Demo", items: [...switcher("admin"), ...designSystem] },
];

export const monitorNavigation: readonly NavSection[] = [
  {
    label: "Practice",
    items: [
      { label: "Dashboard", to: "/monitor/dashboard", icon: "grid" },
      { label: "My listing", to: "/monitor/listing", icon: "sliders" },
      { label: "Sessions", to: "/monitor/sessions", icon: "calendar" },
      { label: "Wallet", to: "/monitor/wallet", icon: "chart" },
      { label: "AI assistant", to: "/chat", icon: "sparkles" },
    ],
  },
  { label: "Demo", items: [...switcher("monitor"), ...designSystem] },
];
