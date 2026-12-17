import { Badge, ButtonLink, Icon } from "@techbridge/ui";

import { site } from "../../content/site";
import { href } from "../../lib/paths";

/** Public top bar: brand, section links, sign-in and the primary CTA. */
export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="site-header__brand" href={href("/")}>
        <span className="tb-sidebar__brand-mark lp-brand-mark" aria-hidden="true">
          TB
        </span>
        {site.name}
      </a>

      <nav className="site-nav" aria-label="Sections">
        {site.nav.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="site-header__actions">
        <Badge tone="lilac" dot>
          Beta
        </Badge>
        <ButtonLink variant="ghost" size="sm" href={href("/login")}>
          Sign in
        </ButtonLink>
        <ButtonLink size="sm" href={href("/register")} iconRight={<Icon name="arrowRight" size={14} />}>
          Get started
        </ButtonLink>
      </div>
    </header>
  );
}
