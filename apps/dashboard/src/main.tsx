import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import "@fontsource-variable/inter";
import "@techbridge/ui/tokens.css";
import "@techbridge/ui/styles.css";
import "./styles/app.css";

import { DashboardLayout } from "./app/DashboardLayout";
import { MentorLayout } from "./app/MentorLayout";
import { DashboardPage } from "./routes/DashboardPage";
import { NotFoundPage } from "./routes/NotFoundPage";
import { PortfolioPage } from "./routes/PortfolioPage";
import { ProgramsPage } from "./routes/ProgramsPage";
import { RoadmapPage } from "./routes/RoadmapPage";
import { SettingsPage } from "./routes/SettingsPage";
import { TeamWorkspacePage } from "./routes/TeamWorkspacePage";
import { DesignSystemPage } from "./routes/DesignSystemPage";
import { MentorDashboardPage } from "./routes/MentorDashboardPage";
import { MentorTasksPage } from "./routes/MentorTasksPage";

const container = document.getElementById("root");
if (!container) throw new Error("Root container #root not found");

createRoot(container).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Routes>
        <Route path="/" element={<Navigate to="/student/dashboard" replace />} />
        <Route element={<DashboardLayout />}>
          <Route path="/student/dashboard" element={<DashboardPage />} />
          <Route path="/student/programs" element={<ProgramsPage />} />
          <Route path="/student/programs/:programId/roadmap" element={<RoadmapPage />} />
          <Route path="/student/workspace/:teamId" element={<TeamWorkspacePage />} />
          <Route path="/student/portfolio" element={<PortfolioPage />} />
          <Route path="/student/settings" element={<SettingsPage />} />
          <Route path="/design" element={<DesignSystemPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<MentorLayout />}>
          <Route path="/mentor/dashboard" element={<MentorDashboardPage />} />
          <Route path="/mentor/tasks" element={<MentorTasksPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
