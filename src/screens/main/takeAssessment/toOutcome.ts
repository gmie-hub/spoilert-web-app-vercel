import type { AssessmentOutcome } from "./types";

/**
 * One result as `GET /assessments/attempts/results?assessment_attempt_id=…`
 * lists it, in a page of results (only the fields used here).
 */
interface ApiAttemptResult {
  assessment_attempt_id?: number | string | null;
  /** Decimal strings: "1.00" of "15.00". */
  points_obtained?: string | number | null;
  total_points?: string | number | null;
  correct_answers?: number | null;
  total_questions?: number | null;
  /** A decimal string: "6.67". */
  percentage?: string | number | null;
  /** Null when the assessment has no pass mark. */
  is_passed?: boolean | number | string | null;
  /** When it was graded; at hand-in for an auto-graded one. */
  evaluated_at?: string | null;
  /** Not seen in full yet: its time fields are read by their likely names. */
  attempt?: {
    started_at?: string | null;
    submitted_at?: string | null;
    completed_at?: string | null;
  } | null;
}

const toNumber = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

// "2026-12-01 15:00:00" (no "T") is a date Safari can't read, so it gets one.
const toIsoDate = (value: unknown) => {
  if (typeof value !== "string" || !value.trim()) return null;

  const date = new Date(value.trim().replace(/^(\d{4}-\d{2}-\d{2}) (?=\d)/, "$1T"));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const toPassed = (value: ApiAttemptResult["is_passed"]) => {
  if (value === true || value === 1 || value === "1") return true;
  if (value === false || value === 0 || value === "0") return false;
  return null;
};

// The attempt's own result from the page. Another attempt's is never shown in
// its place.
const pickResult = (data: unknown, attemptId: string) => {
  const list = Array.isArray(data)
    ? data
    : (data as { data?: unknown } | null)?.data;
  if (!Array.isArray(list)) return null;

  return (
    list.find(
      (item): item is ApiAttemptResult =>
        !!item &&
        typeof item === "object" &&
        String((item as ApiAttemptResult).assessment_attempt_id) === attemptId,
    ) ?? null
  );
};

interface Fallbacks {
  attemptId: string;
  /** How many questions the attempt had, for when the total isn't given. */
  questionCount: number;
  /** ISO. When the page started the attempt, for when the API doesn't say. */
  startedAt: string | null;
}

/** The result page's figures, or null when the response holds no result for the attempt. */
export const toOutcome = (
  data: unknown,
  { attemptId, questionCount, startedAt }: Fallbacks,
): AssessmentOutcome | null => {
  const result = pickResult(data, attemptId);
  if (!result) return null;

  // Points, since a question can be worth more than one; the count of right
  // answers only if no points are given.
  const points = toNumber(result.points_obtained);
  const score = points ?? toNumber(result.correct_answers);
  if (score === null) return null;

  const outOf =
    (points === null ? null : toNumber(result.total_points)) ??
    toNumber(result.total_questions) ??
    questionCount;

  const submittedAt =
    toIsoDate(result.attempt?.submitted_at) ??
    toIsoDate(result.attempt?.completed_at) ??
    toIsoDate(result.evaluated_at) ??
    new Date().toISOString();
  // The attempt's `started_at`: the "Date Taken" on the result page.
  const begunAt = toIsoDate(result.attempt?.started_at) ?? startedAt;

  return {
    score,
    outOf,
    // Exactly the API's figure ("6.67"), never rounded.
    percent: toNumber(result.percentage),
    passed: toPassed(result.is_passed),
    startedAt: begunAt,
    submittedAt,
    durationSeconds: begunAt
      ? Math.max(0, (Date.parse(submittedAt) - Date.parse(begunAt)) / 1000)
      : 0,
  };
};
