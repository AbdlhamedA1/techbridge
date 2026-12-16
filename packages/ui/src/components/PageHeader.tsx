import type { ReactNode } from "react";

export interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

/** Sits at the top of every page: what this screen is, plus its primary action. */
export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <header className="tb-page-header">
      <div className="tb-page-header__text">
        {eyebrow ? <p className="tb-page-header__eyebrow">{eyebrow}</p> : null}
        <h1 className="tb-page-header__title">{title}</h1>
        {description ? <p className="tb-page-header__description">{description}</p> : null}
      </div>
      {actions ? <div className="tb-page-header__actions">{actions}</div> : null}
    </header>
  );
}
