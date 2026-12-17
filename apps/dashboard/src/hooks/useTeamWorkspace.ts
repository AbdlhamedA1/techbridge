import { useCallback, useEffect, useState } from "react";

import type { AiReview, BoardColumn, TeamWorkspace, WorkItemPriority } from "@techbridge/core";

import { teamApi } from "../api";
import type { AsyncState } from "./useAsync";

/**
 * Loads the team workspace and applies the actions the screen offers.
 *
 * Mutations go through the contract and then re-read it, so what the student
 * sees is what the service returned. A failed refresh keeps the last good copy
 * rather than blanking the board.
 */
export function useTeamWorkspace(teamId: string) {
  const [state, setState] = useState<AsyncState<TeamWorkspace>>({ status: "loading" });
  const [workspace, setWorkspace] = useState<TeamWorkspace | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    teamApi.get(teamId).then(
      (data) => {
        if (!active) return;
        setWorkspace(data);
        setState({ status: "success", data });
      },
      (error: unknown) => {
        if (!active) return;
        setState({
          status: "error",
          error: error instanceof Error ? error : new Error("Something went wrong"),
        });
      },
    );

    return () => {
      active = false;
    };
  }, [teamId, attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  }, []);

  const refresh = useCallback(async () => {
    try {
      setWorkspace(await teamApi.get(teamId));
    } catch {
      // The mutation already surfaced its own error; keep the last good copy.
    }
  }, [teamId]);

  const addTask = useCallback(
    async (input: { title: string; column: BoardColumn; priority: WorkItemPriority }) => {
      await teamApi.createTask({ teamId, ...input });
      await refresh();
    },
    [teamId, refresh],
  );

  const moveTask = useCallback(
    async (taskId: string, column: BoardColumn) => {
      await teamApi.moveTask({ teamId, taskId, column });
      await refresh();
    },
    [teamId, refresh],
  );

  const reportBlocker = useCallback(
    async (taskId: string, description: string, impact?: string) => {
      await teamApi.reportBlocker({ teamId, taskId, description, impact });
      await refresh();
    },
    [teamId, refresh],
  );

  const submitStandup = useCallback(
    async (input: { yesterday: string; today: string; blockers: string }) => {
      await teamApi.submitStandup({ teamId, ...input });
      await refresh();
    },
    [teamId, refresh],
  );

  const runAiReview = useCallback(
    async (prNumber: number): Promise<AiReview> => {
      const review = await teamApi.runAiReview({ teamId, prNumber });
      await refresh();
      return review;
    },
    [teamId, refresh],
  );

  const sendMessage = useCallback(
    async (body: string) => {
      await teamApi.sendMessage({ teamId, body });
      await refresh();
    },
    [teamId, refresh],
  );

  return {
    state,
    reload,
    workspace,
    addTask,
    moveTask,
    reportBlocker,
    submitStandup,
    runAiReview,
    sendMessage,
  };
}
