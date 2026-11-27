import type { StartedAttempt, TakeQuestion } from "./types";

// Reads what `POST /assessments/attempts/{id}/start` hands back.
//
// No response from it has been seen yet, so each part is looked for under the
// names the API is likely to use (snake_case, like its other responses). Once a
// real response is known, trim each list down to its one name.

type Raw = Record<string, unknown>;

const isRecord = (value: unknown): value is Raw =>
  !!value && typeof value === "object" && !Array.isArray(value);

const toText = (value: unknown) =>
  typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";

const firstText = (raw: Raw, keys: string[]) =>
  keys.map((key) => toText(raw[key])).find(Boolean) ?? "";

const firstArray = (candidates: unknown[]) =>
  candidates.find((candidate): candidate is unknown[] => Array.isArray(candidate));

// "2026-12-01 15:00:00" (no "T") is a date Safari can't read, so it gets one.
const toIsoDate = (value: unknown) => {
  const text = toText(value).replace(/^(\d{4}-\d{2}-\d{2}) (?=\d)/, "$1T");
  if (!text) return null;

  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

// An option is either its text alone or an object carrying it.
const toOption = (raw: unknown) => {
  if (typeof raw === "string" || typeof raw === "number") {
    const text = String(raw).trim();
    return text ? { id: text, text } : null;
  }
  if (!isRecord(raw)) return null;

  const id = firstText(raw, ["id", "key", "value"]);
  const text = firstText(raw, ["option", "text", "label", "value", "body", "content"]);
  return id && text ? { id, text } : null;
};

const toType = (raw: Raw, hasOptions: boolean): TakeQuestion["type"] => {
  const type = firstText(raw, ["type", "question_type"]).toLowerCase();

  if (type.includes("blank") || type.includes("fill")) return "fill-in-the-blank";
  if (type.includes("choice") || type.includes("mcq") || type.includes("multiple")) {
    return "multiple-choice";
  }
  return hasOptions ? "multiple-choice" : "fill-in-the-blank";
};

// A question without an id is dropped: its answer couldn't be handed in.
const toQuestion = (raw: unknown): TakeQuestion | null => {
  if (!isRecord(raw)) return null;

  const id = toText(raw.id);
  if (!id) return null;

  const text = firstText(raw, ["question", "text", "title", "body", "content"]);
  const options = (firstArray([raw.options, raw.choices]) ?? [])
    .map(toOption)
    .filter((option): option is { id: string; text: string } => option !== null);

  return toType(raw, options.length > 0) === "multiple-choice"
    ? { id, type: "multiple-choice", text, options }
    : { id, type: "fill-in-the-blank", text };
};

const END_KEYS = ["ends_at", "end_time", "end_at", "expires_at", "deadline", "due_at"];

// When the clock stops: the attempt's own end time, or its start (now, if the
// API doesn't say) plus the time limit. Null when there is no limit at all; the
// page then shows no countdown rather than ending the attempt at once.
const toEndsAt = (
  attempt: Raw | null,
  assessment: Raw | null,
  fallbackMinutes: number,
) => {
  const end = attempt && END_KEYS.map((key) => toIsoDate(attempt[key])).find(Boolean);
  if (end) return end;

  const minutes = [attempt?.time_limit, assessment?.time_limit, fallbackMinutes]
    .map(Number)
    .find((value) => Number.isFinite(value) && value > 0);
  if (!minutes) return null;

  const startedAt = toIsoDate(attempt?.started_at) ?? new Date().toISOString();
  return new Date(new Date(startedAt).getTime() + minutes * 60_000).toISOString();
};

/**
 * The attempt the page runs: its id, when it ends, and the questions in the
 * order they are asked. `timeLimitMinutes` is the assessment's, for when the
 * response doesn't carry one.
 */
export const toStartedAttempt = (
  data: unknown,
  timeLimitMinutes: number,
): StartedAttempt => {
  const body = isRecord(data) ? data : {};

  // The attempt is either nested under `attempt` or is the data itself (then it
  // names the assessment it belongs to, or when it started).
  const attempt = isRecord(body.attempt)
    ? body.attempt
    : body.assessment_id !== undefined || body.started_at !== undefined
      ? body
      : null;
  const assessment = isRecord(body.assessment)
    ? body.assessment
    : isRecord(attempt?.assessment)
      ? attempt.assessment
      : null;

  const questions =
    firstArray([
      body.questions,
      attempt?.questions,
      assessment?.questions,
    ]) ?? [];

  return {
    attemptId: toText(attempt?.id) || toText(body.attempt_id),
    endsAt: toEndsAt(attempt, assessment, timeLimitMinutes),
    questions: questions
      .map(toQuestion)
      .filter((question): question is TakeQuestion => question !== null),
  };
};
