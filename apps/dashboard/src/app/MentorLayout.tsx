import { WorkspaceLayout } from "./WorkspaceLayout";
import { mentorNavigation } from "./navigation";

const user = { name: "Youssef Kamal", role: "Mentor" };

export function MentorLayout() {
  return (
    <WorkspaceLayout
      navigation={mentorNavigation}
      user={user}
      searchPlaceholder="Search tasks and teams"
      searchTarget="/mentor/tasks"
    />
  );
}
