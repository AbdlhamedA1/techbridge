import { WorkspaceLayout } from "./WorkspaceLayout";
import { studentNavigation } from "./navigation";

const user = { name: "Nour Hassan", role: "Student" };

export function DashboardLayout() {
  return <WorkspaceLayout navigation={studentNavigation} user={user} />;
}
