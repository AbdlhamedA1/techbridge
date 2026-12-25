import { useState, type FormEvent } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ApiProblem, translateProblem } from "@techbridge/core";
import { Button, Card, CardMeta, Icon, Input, Notice } from "@techbridge/ui";

import { homeForRole, useSession } from "../session/AuthProvider";
import { useIsDemo } from "../session/ApiProvider";
import { useLocale } from "../i18n/LocaleProvider";

/**
 * The dashboard's own sign-in screen (PAGE-AUTH-02). It talks to
 * `POST /auth/login`, which sets httpOnly cookies, and then continues to the
 * page the visitor originally asked for.
 */
export function LoginPage() {
  const { status, user, signIn } = useSession();
  const { locale, t } = useLocale();
  const isDemo = useIsDemo();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requested = params.get("next");
  const next = requested && requested.startsWith("/") ? requested : null;
  const target = next ?? homeForRole(user?.role);

  if (status === "authenticated" && user) {
    return <Navigate to={target} replace />;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const sessionUser = await signIn(identifier.trim(), password);
      navigate(next ?? homeForRole(sessionUser.role), { replace: true });
    } catch (cause) {
      setError(
        cause instanceof ApiProblem
          ? translateProblem(locale, cause)
          : cause instanceof Error
            ? cause.message
            : translateProblem(locale, { messageLocaleKey: "errors.http.unexpected" }),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dash-login">
      <Card tone="cream" padding="lg" className="dash-login__card">
        <div className="dash-login__brand">
          <span className="dash-login__mark" aria-hidden="true">
            TB
          </span>
          <div>
            <h1 className="dash-login__title">Sign in to TechBridge</h1>
            <CardMeta>The workspace for your cohort, team and sprint.</CardMeta>
          </div>
        </div>

        {error ? (
          <Notice tone="danger" live="alert" icon={<Icon name="bell" size={16} />}>
            {error}
          </Notice>
        ) : null}

        <form className="tb-stack" onSubmit={onSubmit} noValidate>
          <Input
            id="login-identifier"
            label="Email or username"
            autoComplete="username"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            required
          />
          <Input
            id="login-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <Button type="submit" disabled={busy || identifier.length === 0 || password.length === 0}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
          <p className="tb-text-sm tb-muted">
            {t("common.signOut")} is available from the sidebar once you are in.
          </p>
        </form>

        {isDemo ? (
          <Notice tone="info" icon={<Icon name="sparkles" size={16} />}>
            <strong>{t("common.demoData")}</strong>
            <span>
              Any password works. Use an address containing <code className="tb-ltr">admin</code>,{" "}
              <code className="tb-ltr">monitor</code> or <code className="tb-ltr">student</code> to
              sign in as that role.
            </span>
          </Notice>
        ) : null}
      </Card>
    </div>
  );
}
