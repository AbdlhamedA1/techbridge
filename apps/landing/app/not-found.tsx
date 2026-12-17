import { ButtonLink } from "@techbridge/ui";
import { href } from "../lib/paths";

export default function NotFound() {
  return (
    <main className="auth">
      <div className="auth__panel">
        <div className="auth__panel-inner tb-stack">
          <p className="tb-eyebrow">404</p>
          <h1 className="auth-card__title">That page does not exist</h1>
          <p className="auth-card__subtitle">
            The link may be old. The landing page is the safest place to start again.
          </p>
          <div className="tb-row">
            <ButtonLink href={href("/")}>Back to the landing page</ButtonLink>
            <ButtonLink variant="secondary" href={href("/login")}>
              Sign in
            </ButtonLink>
          </div>
        </div>
      </div>
    </main>
  );
}
