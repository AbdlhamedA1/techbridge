import { WorkspaceLayout } from "./WorkspaceLayout";
import { adminNavigation } from "./navigation";
import { useSession } from "../session/AuthProvider";

export function AdminLayout() {
  const { user } = useSession();
  return (
    <WorkspaceLayout
      navigation={adminNavigation}
      user={{
        name: user ? `${user.firstName} ${user.lastName}` : "Salma Fahmy",
        role: "Admin",
      }}
      searchPlaceholder="Search users and programs"
      searchTarget="/admin/users"
    />
  );
}
