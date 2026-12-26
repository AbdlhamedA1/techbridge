import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { UserRole } from "@techbridge/core";
import { Card, CardMeta, CardTitle, Button } from "@techbridge/ui";

import { useSession } from "./AuthProvider";
import { useIsDemo } from "./ApiProvider";
import { homeForRole } from "./AuthProvider";

/**
 * The dashboard guard. Unauthenticated visitors go to the login screen with the
 * path they wanted, so signing in lands them where they were headed instead of
 * on a generic home.
 */
export function ProtectedRoute({
  allow,
  children,
}: {
  allow?: readonly UserRole[];
  children: ReactNode;
}) {
  const { status, user, error, reload } = useSession();
  const isDemo = useIsDemo();
  const location = useLocation();

  if (status === "checking") {
    return (
      <div className="dash-splash" role="status" aria-live="polite">
        <Card>
          <CardTitle>Connecting to the server</CardTitle>
          <CardMeta>
            Checking your session. A sleeping service can take a few seconds to answer, and this
            page continues on its own once it does.
          </CardMeta>
          <span className="dash-skeleton" style={{ width: 220 }} />
        </Card>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="dash-splash">
        <Card>
          <CardTitle>We could not check your session</CardTitle>
          <CardMeta>{error ?? "The service did not answer."}</CardMeta>
          <div className="tb-row tb-mt-2">
            <Button size="sm" variant="secondary" onClick={reload}>
              Try again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (status === "anonymous" || !user) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }

  if (allow && !allow.includes(user.role) && !isDemo) {
    return (
      <div className="dash-splash">
        <Card>
          <CardTitle>This workspace is not open to your role</CardTitle>
          <CardMeta>
            You are signed in as {user.role.replace("_", " ")}. The page you asked for belongs to
            another workspace.
          </CardMeta>
          <div className="tb-row tb-mt-2">
            <Button size="sm" onClick={() => window.location.assign(homeForRole(user.role))}>
              Go to my workspace
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Demo mode runs every workspace in one app so a reviewer can see all of them;
  // the role gate above is the real behaviour once the API is switched on.
  return <>{children}</>;
}
