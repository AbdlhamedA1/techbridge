import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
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
  const location = useLocation();

  /**
   * The navigation drawer, which only exists below the sidebar breakpoint.
   * It closes on a navigation, on Escape, and on the scrim, and the page
   * behind it stops scrolling while it is open.
   */
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!navOpen) return;

    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") setNavOpen(false);
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [navOpen]);

  function onSignOut(): void {
    void signOut().finally(() => navigate("/login", { replace: true }));
  }

  return (
    <AppShell
      navOpen={navOpen}
      onNavClose={() => setNavOpen(false)}
      sidebar={
        <>
          <button
            type="button"
            className="tb-sidebar__close"
            aria-label="Close menu"
            onClick={() => setNavOpen(false)}
          >
            <Icon name="close" size={16} />
          </button>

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
        onMenu={() => setNavOpen(true)}
        menuOpen={navOpen}
      />
      <Outlet />
    </AppShell>
  );
}
