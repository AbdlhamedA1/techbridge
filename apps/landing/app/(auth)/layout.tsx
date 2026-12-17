import type { ReactNode } from "react";

import { Card, CardMeta, CardTitle, Icon } from "@techbridge/ui";
import { href } from "../../lib/paths";

const points = [
  "A mentor reviews every sprint you run.",
  "Your pull requests and reviews become your portfolio.",
  "The certificate is issued from the work, not a quiz.",
] as const;

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth__brand">
        <a className="site-header__brand" href={href("/")} style={{ color: "inherit" }}>
          <span className="tb-sidebar__brand-mark" aria-hidden="true">
            TB
          </span>
          TechBridge
        </a>

        <div className="tb-stack tb-stack--sm">
          <p className="tb-eyebrow" style={{ color: "var(--tb-sidebar-muted)" }}>
            Practical training for student teams
          </p>
          <p className="auth__brand-title">Start where the work is.</p>
          <p className="auth__brand-lead">
            Sprints, code review and a mentor who reads what you ship. Apply to one of three launch
            tracks.
          </p>
        </div>

        <div className="auth__brand-points">
          {points.map((point) => (
            <p className="auth__brand-point" key={point}>
              <Icon name="check" size={16} />
              <span>{point}</span>
            </p>
          ))}
        </div>

        <div className="auth__brand-cards" aria-hidden="true">
          <Card tone="lilac" padding="sm">
            <CardTitle>Frontend</CardTitle>
            <CardMeta>Interfaces, systems, accessibility</CardMeta>
          </Card>
          <Card tone="pink" padding="sm">
            <CardTitle>Backend</CardTitle>
            <CardMeta>APIs, data, tests</CardMeta>
          </Card>
        </div>

      </aside>

      <div className="auth__panel">
        <div className="auth__panel-inner">{children}</div>
      </div>
    </div>
  );
}
