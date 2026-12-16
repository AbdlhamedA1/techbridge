import { NavLink, Outlet } from "react-router-dom";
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
import { studentNavigation } from "./navigation";

const user = { name: "Nour Hassan", role: "Student" };

export function DashboardLayout() {
  return (
    <AppShell
      sidebar={
        <>
          <SidebarBrand mark="TB">TechBridge</SidebarBrand>

          <SidebarNav>
            {studentNavigation.map((section) => (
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
            <SidebarItem icon={<Icon name="logout" />}>Sign out</SidebarItem>
          </SidebarFooter>
        </>
      }
    >
      <Topbar userName={user.name} role={user.role} />
      <Outlet />
    </AppShell>
  );
}
