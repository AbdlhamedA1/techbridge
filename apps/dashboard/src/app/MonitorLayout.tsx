import { WorkspaceLayout } from "./WorkspaceLayout";
import { monitorNavigation } from "./navigation";
import { useSession } from "../session/AuthProvider";

export function MonitorLayout() {
  const { user } = useSession();
  return (
    <WorkspaceLayout
      navigation={monitorNavigation}
      user={{
        name: user ? `${user.firstName} ${user.lastName}` : "Hana Sabry",
        role: "Personal monitor",
      }}
      searchPlaceholder="Search sessions"
      searchTarget="/monitor/sessions"
    />
  );
}
