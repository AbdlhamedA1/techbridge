import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import "./styles/fonts.css";
import "@techbridge/ui/tokens.css";
import "@techbridge/ui/styles.css";
import "./styles/app.css";
import "./styles/chat-soft.css";

import { Button, Card, CardMeta, CardTitle } from "@techbridge/ui";

import { AdminLayout } from "./app/AdminLayout";
import { ChatLayout } from "./app/ChatLayout";
import { DashboardLayout } from "./app/DashboardLayout";
import { MentorLayout } from "./app/MentorLayout";
import { MonitorLayout } from "./app/MonitorLayout";
import { LocaleProvider } from "./i18n/LocaleProvider";
import { ApiProvider } from "./session/ApiProvider";
import { AuthProvider, homeForRole, useSession } from "./session/AuthProvider";
import { ProtectedRoute } from "./session/ProtectedRoute";
import { LoginPage } from "./routes/LoginPage";
import { NotFoundPage } from "./routes/NotFoundPage";

/*
 * Route-level code splitting: every screen is its own chunk, so the first paint
 * only pays for the shell and the page the visitor asked for. The design-system
 * preview is dev-only and is compiled out of the production bundle.
 */
const DashboardPage = lazy(() =>
  import("./routes/DashboardPage").then((module) => ({ default: module.DashboardPage })),
);
const ProgramsPage = lazy(() =>
  import("./routes/ProgramsPage").then((module) => ({ default: module.ProgramsPage })),
);
const RoadmapPage = lazy(() =>
  import("./routes/RoadmapPage").then((module) => ({ default: module.RoadmapPage })),
);
const TeamWorkspacePage = lazy(() =>
  import("./routes/TeamWorkspacePage").then((module) => ({ default: module.TeamWorkspacePage })),
);
const PortfolioPage = lazy(() =>
  import("./routes/PortfolioPage").then((module) => ({ default: module.PortfolioPage })),
);
const SettingsPage = lazy(() =>
  import("./routes/SettingsPage").then((module) => ({ default: module.SettingsPage })),
);
const MentorDashboardPage = lazy(() =>
  import("./routes/MentorDashboardPage").then((module) => ({
    default: module.MentorDashboardPage,
  })),
);
const MentorTasksPage = lazy(() =>
  import("./routes/MentorTasksPage").then((module) => ({ default: module.MentorTasksPage })),
);
const AdminOverviewPage = lazy(() =>
  import("./routes/admin/AdminOverviewPage").then((module) => ({
    default: module.AdminOverviewPage,
  })),
);
const AdminStaffPage = lazy(() =>
  import("./routes/admin/AdminStaffPage").then((module) => ({ default: module.AdminStaffPage })),
);
const AdminProgramsPage = lazy(() =>
  import("./routes/admin/AdminProgramsPage").then((module) => ({
    default: module.AdminProgramsPage,
  })),
);
const AdminTrustPage = lazy(() =>
  import("./routes/admin/AdminTrustPage").then((module) => ({ default: module.AdminTrustPage })),
);
const AdminUsersPage = lazy(() =>
  import("./routes/admin/AdminUsersPage").then((module) => ({ default: module.AdminUsersPage })),
);
const MonitorDashboardPage = lazy(() =>
  import("./routes/monitor/MonitorDashboardPage").then((module) => ({
    default: module.MonitorDashboardPage,
  })),
);
const MonitorListingPage = lazy(() =>
  import("./routes/monitor/MonitorListingPage").then((module) => ({
    default: module.MonitorListingPage,
  })),
);
const MonitorSessionsPage = lazy(() =>
  import("./routes/monitor/MonitorSessionsPage").then((module) => ({
    default: module.MonitorSessionsPage,
  })),
);
const ChatPage = lazy(() =>
  import("./routes/ChatPage").then((module) => ({ default: module.ChatPage })),
);
const MonitorWalletPage = lazy(() =>
  import("./routes/monitor/MonitorWalletPage").then((module) => ({
    default: module.MonitorWalletPage,
  })),
);

const DesignSystemPage = import.meta.env.DEV
  ? lazy(() =>
      import("./routes/DesignSystemPage").then((module) => ({ default: module.DesignSystemPage })),
    )
  : null;

/** "/" sends a signed-in visitor to their own workspace. */
function RootRedirect() {
  const { status, user, error, reload } = useSession();
  if (status === "checking") return <RouteFallback />;
  // A service that cannot be reached is not a visitor who is not signed in:
  // sending them to the login form would hand them a form that cannot submit.
  if (status === "error") {
    return (
      <div className="dash-splash">
        <Card>
          <CardTitle>The server is not answering</CardTitle>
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
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={homeForRole(user.role)} replace />;
}

function RouteFallback() {
  return (
    <div className="dash-splash" role="status" aria-live="polite">
      <Card>
        <CardTitle>Connecting to the server</CardTitle>
        <CardMeta>
          The service sleeps when it is idle and takes a few seconds to wake. This page carries on
          by itself as soon as it answers.
        </CardMeta>
        <span className="dash-skeleton" style={{ width: 220 }} />
      </Card>
    </div>
  );
}

const container = document.getElementById("root");
if (!container) throw new Error("Root container #root not found");

createRoot(container).render(
  <StrictMode>
    <LocaleProvider>
      <ApiProvider>
        <AuthProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<RootRedirect />} />
                <Route path="/login" element={<LoginPage />} />

                <Route
                  element={
                    <ProtectedRoute allow={["student"]}>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/student/dashboard" element={<DashboardPage />} />
                  <Route path="/student/programs" element={<ProgramsPage />} />
                  <Route path="/student/programs/:programId/roadmap" element={<RoadmapPage />} />
                  <Route path="/student/workspace/:teamId" element={<TeamWorkspacePage />} />
                  <Route path="/student/portfolio" element={<PortfolioPage />} />
                  <Route path="/student/settings" element={<SettingsPage />} />
                  {DesignSystemPage ? (
                    <Route path="/design" element={<DesignSystemPage />} />
                  ) : null}
                </Route>

                <Route
                  element={
                    <ProtectedRoute allow={["mentor"]}>
                      <MentorLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/mentor/dashboard" element={<MentorDashboardPage />} />
                  <Route path="/mentor/tasks" element={<MentorTasksPage />} />
                </Route>

                <Route
                  element={
                    <ProtectedRoute allow={["admin"]}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/admin/overview" element={<AdminOverviewPage />} />
                  <Route path="/admin/staff" element={<AdminStaffPage />} />
                  <Route path="/admin/programs" element={<AdminProgramsPage />} />
                  <Route path="/admin/trust" element={<AdminTrustPage />} />
                  <Route path="/admin/users" element={<AdminUsersPage />} />
                </Route>

                <Route
                  element={
                    <ProtectedRoute allow={["personal_monitor"]}>
                      <MonitorLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/monitor/dashboard" element={<MonitorDashboardPage />} />
                  <Route path="/monitor/listing" element={<MonitorListingPage />} />
                  <Route path="/monitor/sessions" element={<MonitorSessionsPage />} />
                  <Route path="/monitor/wallet" element={<MonitorWalletPage />} />
                </Route>

                <Route
                  element={
                    <ProtectedRoute allow={["student", "mentor", "admin", "personal_monitor"]}>
                      <ChatLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/chat" element={<ChatPage />} />
                  <Route path="/chat/:conversationId" element={<ChatPage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ApiProvider>
    </LocaleProvider>
  </StrictMode>,
);
