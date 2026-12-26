import type { UserRole } from "@techbridge/core";

import { WorkspaceLayout } from "./WorkspaceLayout";
import {
  adminNavigation,
  mentorNavigation,
  monitorNavigation,
  studentNavigation,
  type NavSection,
} from "./navigation";
import { useSession } from "../session/AuthProvider";

const NAVIGATION: Record<UserRole, readonly NavSection[]> = {
  student: studentNavigation,
  mentor: mentorNavigation,
  admin: adminNavigation,
  personal_monitor: monitorNavigation,
};

const ROLE_LABEL: Record<UserRole, string> = {
  student: "Student",
  mentor: "Mentor",
  admin: "Admin",
  personal_monitor: "Personal monitor",
};

/**
 * The assistant is a shared element, so it keeps the frame of the workspace the
 * person is already in: their own sidebar, with the assistant selected. That is
 * why there is one route and no second navigation tree.
 */
export function ChatLayout() {
  const { user } = useSession();
  const role: UserRole = user?.role ?? "student";

  return (
    <WorkspaceLayout
      navigation={NAVIGATION[role]}
      user={{
        name: user ? `${user.firstName} ${user.lastName}` : "TechBridge user",
        role: ROLE_LABEL[role],
      }}
      searchPlaceholder="Search conversations"
      searchTarget="/chat"
    />
  );
}
