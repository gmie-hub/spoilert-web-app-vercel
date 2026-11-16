import type {
  AssessmentOutcome,
  AssessmentOverview,
  StartedAttempt,
} from "./types";

// The one place a learner's attempt is read from and sent to.
//
// The app has no assessment endpoint yet, so there is nothing to read: the
// overview resolves with `null` (the page says the assessment isn't available)
// and starting or submitting fails with a message the page shows. When the
// endpoint exists, call it from each of these and return the shapes of
// `types.ts`. Throw an `Error` with a readable message if a request fails (an
// assessment that has expired, a private one the learner wasn't invited to, one
// they have already taken); the page shows it.
//
// The attempt belongs to the server: it should start the clock on `start`, hand
// back `endsAt`, and refuse answers that arrive after it.

/** One assessment's details; `null` when it doesn't exist or isn't open to them. */
export const fetchAssessmentOverview = async (
  id: string,
): Promise<AssessmentOverview | null> => {
  void id;

  return null;
};

/**
 * Starts the signed-in learner's attempt and returns the questions and the end
 * time. `info` is what they filled in under "Before You Begin", by the label the
 * tutor gave each detail.
 */
export const startAssessment = async (
  id: string,
  info: Record<string, string>,
): Promise<StartedAttempt> => {
  void id;
  void info;

  throw new Error("Taking an assessment isn't available yet.");
};

/**
 * Hands in the attempt and returns the result. `answers` maps a question's id to
 * the id of the option picked, or to the text typed for a fill-in-the-blank.
 * Questions left unanswered are left out.
 */
export const submitAssessment = async (
  id: string,
  attemptId: string,
  answers: Record<string, string>,
): Promise<AssessmentOutcome> => {
  void id;
  void attemptId;
  void answers;

  throw new Error("Submitting an assessment isn't available yet.");
};
