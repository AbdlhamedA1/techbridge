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
      { label: "Team workspace", to: "/student/workspace", icon: "layout", soon: true },
      { label: "Portfolio", to: "/student/portfolio", icon: "box", soon: true },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Settings", to: "/student/settings", icon: "settings" },
      { label: "Design system", to: "/design", icon: "palette" },
    ],
  },
];
