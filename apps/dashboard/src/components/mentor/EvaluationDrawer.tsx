import { useState } from "react";
import {
  EVALUATION_CRITERIA,
  EVALUATION_DECISION_LABELS,
  EVALUATION_STATE_LABELS,
  TEAM_ROLE_LABELS,
  type EvaluationDecision,
  type MentorStudent,
  type StudentEvaluationInput,
  type StudentEvaluationResult,
} from "@techbridge/core";
import { Badge, Button, Drawer, Icon, Notice, Textarea, cx } from "@techbridge/ui";

import { formatDate } from "../../lib/format";
import { evaluationTone } from "../../lib/mentor";

const SCORES = [1, 2, 3, 4, 5] as const;

export interface EvaluationDrawerProps {
  student: MentorStudent | null;
  onClose: () => void;
  onSave: (input: StudentEvaluationInput) => Promise<StudentEvaluationResult>;
  onSignedOff: (student: MentorStudent, result: StudentEvaluationResult) => void;
}

/**
 * The mentor's evaluation of one student in one team (FR-024). Criteria are
 * scored out of five, the summary is required, and nothing is signed off until
 * the mentor submits it: the AI draft is advisory (AIR-008).
 */
export function EvaluationDrawer({ student, onClose, onSave, onSignedOff }: EvaluationDrawerProps) {
  // The parent remounts this drawer per student (`key`), so the form starts from
  // that student's last score instead of syncing props into state in an effect.
  const [scores, setScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      EVALUATION_CRITERIA.map((criterion) => [
        criterion,
        student?.score ? Math.round(student.score) : 3,
      ]),
    ),
  );
  const [summary, setSummary] = useState("");
  const [decision, setDecision] = useState<EvaluationDecision>("pass");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<StudentEvaluationResult | null>(null);

  const average =
    EVALUATION_CRITERIA.reduce((sum, criterion) => sum + (scores[criterion] ?? 0), 0) /
    EVALUATION_CRITERIA.length;

  async function submit() {
    if (!student) return;
    if (summary.trim().length < 20) {
      setError("Write at least a sentence the student can learn from.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const saved = await onSave({
        studentId: student.id,
        teamId: student.teamId,
        criteria: EVALUATION_CRITERIA.map((criterion) => ({
          label: criterion,
          score: scores[criterion] ?? 0,
          outOf: 5,
        })),
        summary: summary.trim(),
        decision,
      });
      setResult(saved);
      onSignedOff(student, saved);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That evaluation did not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Drawer
      open={student !== null}
      eyebrow={student ? `${student.teamName} · ${TEAM_ROLE_LABELS[student.role]}` : undefined}
      title={student ? student.name : "Evaluation"}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            {result ? "Close" : "Cancel"}
          </Button>
          <Button onClick={submit} disabled={busy || result !== null}>
            {busy ? "Signing off..." : result ? "Signed off" : "Sign off evaluation"}
          </Button>
        </>
      }
    >
      {student ? (
        <div className="tb-stack">
          {result ? (
            <Notice tone="success" live="status" icon={<Icon name="check" size={16} />}>
              <strong>Evaluation signed off</strong>
              <span>
                {student.name} scores {result.score.toFixed(1)} out of {result.scoreOutOf}. The
                student is notified, and the score carries your name.
              </span>
            </Notice>
          ) : (
            <Notice tone="info" icon={<Icon name="sparkles" size={16} />}>
              <strong>Your judgement is the grade</strong>
              <span>
                The AI draft is a starting point only. Nothing reaches the student until you sign it
                off here.
              </span>
            </Notice>
          )}

          <dl className="mentor-facts">
            <div>
              <dt>Sprint tasks</dt>
              <dd>
                {student.tasksDone} of {student.tasksTotal} done
              </dd>
            </div>
            <div>
              <dt>Pull requests merged</dt>
              <dd>{student.prsMerged}</dd>
            </div>
            <div>
              <dt>Standups on time</dt>
              <dd>
                {student.standupsOnTime} of {student.standupsTotal}
              </dd>
            </div>
            <div>
              <dt>Current state</dt>
              <dd>
                <Badge tone={evaluationTone[student.evaluation]} dot>
                  {EVALUATION_STATE_LABELS[student.evaluation]}
                </Badge>
              </dd>
            </div>
          </dl>

          {student.evaluatedAt ? (
            <p className="mentor-hint">Last touched {formatDate(student.evaluatedAt)}.</p>
          ) : null}

          <section className="mentor-criteria" aria-label="Evaluation criteria">
            {EVALUATION_CRITERIA.map((criterion) => (
              <div key={criterion} className="mentor-criteria__row">
                <span className="mentor-criteria__label">{criterion}</span>
                <div
                  className="mentor-criteria__scores"
                  role="group"
                  aria-label={`${criterion} score out of 5`}
                >
                  {SCORES.map((score) => (
                    <button
                      key={score}
                      type="button"
                      className={cx(
                        "mentor-score",
                        (scores[criterion] ?? 0) === score && "mentor-score--active",
                      )}
                      aria-pressed={(scores[criterion] ?? 0) === score}
                      disabled={result !== null}
                      onClick={() => setScores((current) => ({ ...current, [criterion]: score }))}
                    >
                      {score}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <p className="mentor-criteria__average">
              Average <strong>{average.toFixed(1)}</strong> out of 5
            </p>
          </section>

          <Textarea
            id="evaluation-summary"
            label="Written feedback"
            hint="What they did well, and the one thing to fix next sprint."
            value={summary}
            error={error ?? undefined}
            disabled={result !== null}
            onChange={(event) => setSummary(event.target.value)}
          />

          <div>
            <p className="tb-field__label">Decision</p>
            <div className="dash-chips">
              {(Object.keys(EVALUATION_DECISION_LABELS) as EvaluationDecision[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  className="dash-chip"
                  aria-pressed={decision === value}
                  disabled={result !== null}
                  onClick={() => setDecision(value)}
                >
                  {EVALUATION_DECISION_LABELS[value]}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}
