import {
  BOARD_COLUMNS,
  BOARD_COLUMN_LABELS,
  EVALUATION_STATE_LABELS,
  MENTOR_ACTIVITY_LABELS,
  REVIEW_QUEUE_KIND_LABELS,
  TEAM_HEALTH_LABELS,
  type BoardColumn,
  type EvaluationState,
  type MentorActivityKind,
  type ReviewQueueKind,
  type TeamHealth,
} from "@techbridge/core";
import type { AvatarTone, BadgeTone, ChartTone, DonutSegment, IconName } from "@techbridge/ui";

/**
 * Presentation mappings for the mentor workspace, in one place so a colour or
 * an icon means the same thing on the dashboard and on the tasks board.
 */

export const healthTone: Record<TeamHealth, BadgeTone> = {
  on_track: "success",
  at_risk: "warning",
  blocked: "danger",
};

export { TEAM_HEALTH_LABELS };

export const evaluationTone: Record<EvaluationState, BadgeTone> = {
  not_started: "neutral",
  draft: "info",
  signed_off: "success",
};

export { EVALUATION_STATE_LABELS };

export const queueKindTone: Record<ReviewQueueKind, BadgeTone> = {
  pull_request: "lilac",
  deliverable: "blue",
  blocker: "danger",
};

export { REVIEW_QUEUE_KIND_LABELS };

export const activityIcon: Record<MentorActivityKind, IconName> = {
  pull_request: "code",
  review: "check",
  blocker: "flag",
  standup: "clock",
  evaluation: "sparkles",
  meeting: "calendar",
};

export { MENTOR_ACTIVITY_LABELS };

/** Column colours stay fixed across the donut and the board tint. */
export const columnChartTone: Record<BoardColumn, ChartTone> = {
  todo: "lilac",
  in_progress: "yellow",
  code_review: "pink",
  testing: "blue",
  done: "ink",
};

export function statusSegments(counts: Record<BoardColumn, number>): DonutSegment[] {
  return BOARD_COLUMNS.map((column) => ({
    label: BOARD_COLUMN_LABELS[column],
    value: counts[column],
    tone: columnChartTone[column],
  }));
}

const avatarTones: readonly AvatarTone[] = ["lilac", "pink", "blue", "yellow", "ink"];

export function avatarToneForIndex(index: number): AvatarTone {
  return avatarTones[index % avatarTones.length] ?? "ink";
}
