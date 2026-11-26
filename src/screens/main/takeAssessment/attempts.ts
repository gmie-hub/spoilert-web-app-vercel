import type { AssessmentOverview } from "./types";

export interface AttemptAllowance {
  /** Null when the assessment sets no limit. */
  allowed: number | null;
  /** Every attempt started counts, handed in or not. */
  used: number;
  /** Null when there is no limit. */
  remaining: number | null;
  /** One is started, not handed in, and still has time on it: it can be continued. */
  inProgress: boolean;
}

/**
 * Where the learner stands: how many goes the assessment allows, how many of
 * theirs are used, and whether one is still running. Only the attempts that
 * are theirs count (`userId` is the signed-in user's, null when signed out).
 */
export const attemptAllowance = (
  overview: AssessmentOverview,
  userId: string | null,
  now: number,
): AttemptAllowance => {
  const mine =
    userId === null
      ? []
      : overview.attempts.filter((attempt) => attempt.userId === userId);
  const allowed = overview.attemptsAllowed;

  return {
    allowed,
    used: mine.length,
    remaining: allowed === null ? null : Math.max(0, allowed - mine.length),
    inProgress: mine.some(
      (attempt) =>
        !attempt.completedAt &&
        !!attempt.expiresAt &&
        Date.parse(attempt.expiresAt) > now,
    ),
  };
};

/** "You have 2 of 3 attempts left." Null when there's no limit to speak of. */
export const attemptsLeftText = ({ allowed, remaining }: AttemptAllowance) => {
  if (allowed === null || remaining === null) return null;
  if (allowed === 1) return "You have only 1 attempt at this assessment.";

  return `You have ${remaining} of ${allowed} attempts left.`;
};

/** Why there's no starting it again. */
export const noAttemptsLeftText = (allowed: number) =>
  allowed === 1
    ? "You've already taken this assessment, and it allows only 1 attempt."
    : `You've used all ${allowed} attempts this assessment allows.`;

export const IN_PROGRESS_TEXT =
  "You have an attempt in progress. Continue it before its time runs out.";
