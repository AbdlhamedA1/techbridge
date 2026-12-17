import { site } from "../../content/site";
import { tracks } from "../../content/tracks";
import { href } from "../../lib/paths";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <div className="site-header__brand">
          <span className="tb-sidebar__brand-mark lp-brand-mark" aria-hidden="true">
            TB
          </span>
          {site.name}
        </div>
        <p className="site-footer__note">
          {site.description} Built with the team at TechBridge.
        </p>
      </div>

      <div>
        <p className="site-footer__title">Platform</p>
        <div className="site-footer__links">
          {site.nav.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </div>
      </div>

      <div>
        <p className="site-footer__title">Tracks</p>
        <div className="site-footer__links">
          {tracks.map((track) => (
            <a key={track.slug} href="#tracks">
              {track.name}
            </a>
          ))}
          <a href={href("/register")}>Create an account</a>
          <a href={href("/login")}>Sign in</a>
        </div>
      </div>
    </footer>
  );
}
