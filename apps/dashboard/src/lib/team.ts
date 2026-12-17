import type {
  BacklogStatus,
  BoardColumn,
  CheckStatus,
  PullRequestState,
  ReviewDecision,
  TeamMember,
  WorkItemPriority,
  AiFindingSeverity,
  ClientFeedback,
} from "@techbridge/core";
import type { AvatarTone, BadgeTone } from "@techbridge/ui";

/**
 * Presentation mappings for the team workspace. Kept in one place so a colour
 * means the same thing on the board, in the backlog and in the review queue.
 */

const avatarTones: readonly AvatarTone[] = ["lilac", "pink", "blue", "yellow", "ink"];

export function memberMap(members: readonly TeamMember[]): Map<string, TeamMember> {
  return new Map(members.map((member) => [member.id, member]));
}

export function memberName(members: Map<string, TeamMember>, id: string | undefined): string {
  if (!id) return "Unassigned";
  return members.get(id)?.name ?? "Unknown member";
}

export function avatarToneFor(members: readonly TeamMember[], id: string | undefined): AvatarTone {
  const index = members.findIndex((member) => member.id === id);
  return avatarTones[index >= 0 ? index % avatarTones.length : 0] ?? "ink";
}

export const priorityTone: Record<WorkItemPriority, BadgeTone> = {
  low: "neutral",
  medium: "info",
  high: "warning",
  urgent: "danger",
};

export const backlogStatusTone: Record<BacklogStatus, BadgeTone> = {
  backlog: "neutral",
  in_sprint: "lilac",
  in_progress: "info",
  code_review: "warning",
  testing: "yellow",
  done: "success",
  blocked: "danger",
};

export const checkTone: Record<CheckStatus, BadgeTone> = {
  passing: "success",
  failing: "danger",
  pending: "neutral",
};

export const pullRequestStateTone: Record<PullRequestState, BadgeTone> = {
  open: "info",
  changes_requested: "warning",
  merged: "lilac",
};

export const reviewDecisionTone: Record<ReviewDecision, BadgeTone> = {
  approved: "success",
  changes_requested: "warning",
  pending: "neutral",
};

export const reviewDecisionLabel: Record<ReviewDecision, string> = {
  approved: "Approved",
  changes_requested: "Changes requested",
  pending: "Awaiting mentor review",
};

export const findingTone: Record<AiFindingSeverity, BadgeTone> = {
  info: "info",
  warning: "warning",
  blocker: "danger",
};

export const clientVerdictTone: Record<ClientFeedback["verdict"], BadgeTone> = {
  approved: "success",
  partial: "warning",
  rejected: "danger",
};

export const clientVerdictLabel: Record<ClientFeedback["verdict"], string> = {
  approved: "Approved",
  partial: "Partially approved",
  rejected: "Not accepted",
};

/** Board columns a student may move a card into. Done needs a merge or a mentor. */
export function movableColumns(current: BoardColumn): readonly BoardColumn[] {
  return ["todo", "in_progress", "code_review", "testing", "done"].filter(
    (column) => column !== current,
  ) as BoardColumn[];
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
