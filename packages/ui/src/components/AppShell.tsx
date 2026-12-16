import type { ReactNode } from "react";
import { cx } from "../lib/cx";

export interface AppShellProps {
  /** Everything inside the docked sidebar. */
  sidebar: ReactNode;
  /** Icon-only rail; content area takes the extra width. */
  compact?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * The full-bleed frame used by every authenticated screen.
 * The sidebar is docked to the inline edge (left in English, right in Arabic)
 * and the content area runs to the opposite edge. No centred container.
 */
export function AppShell({ sidebar, compact = false, className, children }: AppShellProps) {
  return (
    <div className={cx("tb-shell", compact && "tb-shell--compact", className)}>
      <aside className="tb-sidebar">{sidebar}</aside>
      <main className="tb-main">{children}</main>
    </div>
  );
}

export function SidebarBrand({ mark, children }: { mark: ReactNode; children: ReactNode }) {
  return (
    <div className="tb-sidebar__brand">
      <span className="tb-sidebar__brand-mark" aria-hidden="true">
        {mark}
      </span>
      <span>{children}</span>
    </div>
  );
}

export function SidebarNav({ children }: { children: ReactNode }) {
  return <nav className="tb-sidebar__nav" aria-label="Main">{children}</nav>;
}

export function SidebarSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="tb-sidebar__section">
      <p className="tb-sidebar__section-label">{label}</p>
      {children}
    </div>
  );
}

export interface SidebarItemProps {
  icon?: ReactNode;
  href?: string;
  active?: boolean;
  onSelect?: () => void;
  /**
   * Let a router own the element: return your own link with these classes so
   * client-side navigation keeps the design system's look.
   */
  renderAs?: (props: {
    className: string;
    children: ReactNode;
    "aria-current": "page" | undefined;
  }) => ReactNode;
  children: ReactNode;
}

export function SidebarItem({
  icon,
  href,
  active = false,
  onSelect,
  renderAs,
  children,
}: SidebarItemProps) {
  const content = (
    <>
      {icon ? <span className="tb-sidebar__item-icon">{icon}</span> : null}
      <span>{children}</span>
    </>
  );

  if (renderAs) {
    return (
      <>
        {renderAs({
          className: "tb-sidebar__item",
          children: content,
          "aria-current": active ? "page" : undefined,
        })}
      </>
    );
  }

  if (href) {
    return (
      <a className="tb-sidebar__item" href={href} aria-current={active ? "page" : undefined}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      className="tb-sidebar__item"
      aria-current={active ? "page" : undefined}
      onClick={onSelect}
    >
      {content}
    </button>
  );
}

export function SidebarFooter({ children }: { children: ReactNode }) {
  return <div className="tb-sidebar__footer">{children}</div>;
}
