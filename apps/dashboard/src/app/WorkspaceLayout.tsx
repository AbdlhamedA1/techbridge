import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  AppShell,
  Badge,
  Icon,
  SidebarBrand,
  SidebarFooter,
  SidebarItem,
  SidebarNav,
  SidebarSection,
} from "@techbridge/ui";

import { Topbar } from "../components/Topbar";
import { useSession } from "../session/AuthProvider";
import type { NavSection } from "./navigation";

export interface WorkspaceLayoutProps {
  navigation: readonly NavSection[];
  user: { name: string; role: string };
  searchPlaceholder?: string;
  searchTarget?: string;
}

/**
 * One authenticated frame for both workspaces: the sidebar and topbar are the
 * same components, only the navigation and the signed-in person differ.
 */
export function WorkspaceLayout({
  navigation,
  user,
  searchPlaceholder,
  searchTarget,
}: WorkspaceLayoutProps) {
  const { signOut } = useSession();
  const navigate = useNavigate();

  function onSignOut(): void {
    void signOut().finally(() => navigate("/login", { replace: true }));
  }

  return (
    <AppShell
      sidebar={
        <>
          <SidebarBrand mark="TB">TechBridge</SidebarBrand>

          <SidebarNav>
            {navigation.map((section) => (
              <SidebarSection key={section.label} label={section.label}>
                {section.items.map((item) =>
                  item.soon ? (
                    <SidebarItem key={item.to} icon={<Icon name={item.icon} />}>
                      <span className="dash-nav-soon">
                        {item.label}
                        <Badge tone="neutral">soon</Badge>
                      </span>
                    </SidebarItem>
                  ) : (
                    <SidebarItem
                      key={item.to}
                      icon={<Icon name={item.icon} />}
                      renderAs={({ className, children, "aria-current": ariaCurrent }) => (
                        <NavLink
                          to={item.to}
                          className={({ isActive }) =>
                            isActive ? `${className} dash-nav-active` : className
                          }
                          aria-current={ariaCurrent}
                        >
                          {children}
                        </NavLink>
                      )}
                    >
                      {item.label}
                    </SidebarItem>
                  ),
                )}
              </SidebarSection>
            ))}
          </SidebarNav>

          <SidebarFooter>
            <SidebarItem icon={<Icon name="logout" />} onSelect={onSignOut}>
              Sign out
            </SidebarItem>
          </SidebarFooter>
        </>
      }
    >
      <Topbar
        userName={user.name}
        role={user.role}
        searchPlaceholder={searchPlaceholder}
        searchTarget={searchTarget}
      />
      <Outlet />
    </AppShell>
  );
}
