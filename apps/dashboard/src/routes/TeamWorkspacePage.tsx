import { useState } from "react";
import { useParams } from "react-router-dom";
import type { TeamWorkspace } from "@techbridge/core";
import { Drawer, TabPanel, Tabs } from "@techbridge/ui";

import { AsyncView, SkeletonCard } from "../components/AsyncView";
import { BacklogTab } from "../components/team/BacklogTab";
import { ChatTab } from "../components/team/ChatTab";
import { ClientBriefBody } from "../components/team/ClientBriefBody";
import { PullRequestsTab } from "../components/team/PullRequestsTab";
import { SprintBoardTab } from "../components/team/SprintBoardTab";
import { StandupTab } from "../components/team/StandupTab";
import { WorkspaceHeader } from "../components/team/WorkspaceHeader";
import { useTeamWorkspace } from "../hooks/useTeamWorkspace";

const tabs = [
  { value: "board", label: "Sprint board" },
  { value: "backlog", label: "Backlog & client" },
  { value: "standup", label: "Standup, review & retro" },
  { value: "pullRequests", label: "Pull requests" },
  { value: "chat", label: "Chat & meetings" },
] as const;

type TabId = (typeof tabs)[number]["value"];

/**
 * The team workspace: one header, five tabs, every read and every action going
 * through the TeamApi contract in @techbridge/core.
 */
export function TeamWorkspacePage() {
  const { teamId = "" } = useParams();
  const team = useTeamWorkspace(teamId);
  const [tab, setTab] = useState<TabId>("board");
  const [briefOpen, setBriefOpen] = useState(false);

  return (
    <AsyncView
      state={team.state}
      onRetry={team.reload}
      skeleton={
        <div className="tb-stack">
          <SkeletonCard lines={2} />
          <SkeletonCard lines={4} />
        </div>
      }
    >
      {(data) => {
        const workspace: TeamWorkspace = team.workspace ?? data;

        return (
          <div className="tb-stack tb-stack--lg">
            <WorkspaceHeader workspace={workspace} onOpenBrief={() => setBriefOpen(true)} />

            <Tabs
              label="Team workspace views"
              items={tabs.map((item) => ({
                ...item,
                count: tabCount(workspace, item.value),
              }))}
              value={tab}
              onChange={setTab}
            />

            <TabPanel label={tabs.find((item) => item.value === tab)?.label ?? "Team workspace"}>
              {tab === "board" ? (
                <SprintBoardTab
                  workspace={workspace}
                  onAddTask={team.addTask}
                  onMove={team.moveTask}
                  onReportBlocker={team.reportBlocker}
                />
              ) : null}
              {tab === "backlog" ? <BacklogTab workspace={workspace} /> : null}
              {tab === "standup" ? (
                <StandupTab workspace={workspace} onSubmitStandup={team.submitStandup} />
              ) : null}
              {tab === "pullRequests" ? (
                <PullRequestsTab workspace={workspace} onRunAiReview={team.runAiReview} />
              ) : null}
              {tab === "chat" ? (
                <ChatTab workspace={workspace} onSendMessage={team.sendMessage} />
              ) : null}
            </TabPanel>

            <Drawer
              open={briefOpen}
              eyebrow="Client brief"
              title={workspace.clientBrief.companyName}
              onClose={() => setBriefOpen(false)}
            >
              <ClientBriefBody brief={workspace.clientBrief} />
            </Drawer>
          </div>
        );
      }}
    </AsyncView>
  );
}

/** A number on a tab only when it tells the student something to act on. */
function tabCount(workspace: TeamWorkspace, tab: TabId): number | undefined {
  if (tab === "board") {
    return workspace.board.filter((item) => item.column !== "done").length;
  }
  if (tab === "pullRequests") {
    return workspace.pullRequests.filter((item) => item.state !== "merged").length;
  }
  return undefined;
}
