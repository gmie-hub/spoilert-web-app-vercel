import type { AssessmentType } from "@spt/screens/main/assessmentPortal/content";
import type { PublicAssessment } from "@spt/screens/main/home/assessments/types";
import type { QuestionOption } from "@spt/store/createAssessmentStore";

/** An assessment as the learner's own page shows it, before they start. */
export interface AssessmentOverview {
  id: string;
  title: string;
  type: AssessmentType;
  /** Who it is for: the company, institution or organisation. */
  organization: string | null;
  /**
   * The answers to the questions the type asks (course code, faculty, level…),
   * keyed the way the create flow keys them.
   */
  details: Record<string, string>;
  description: string;
  instruction: string;
  questionCount: number;
  multipleChoiceCount: number;
  fillInTheBlankCount: number;
  /** The API has true/false questions too, though the create flow makes none. */
  trueFalseCount: number;
  timeLimitMinutes: number;
  /** ISO. When it was published (or made, before then); the date chip. */
  publishedAt: string | null;
  /** ISO. When a scheduled assessment opens; nothing can be started before. */
  premiereAt: string | null;
  /** ISO. When it stops taking answers; one past it is still shown, as expired. */
  expiresAt: string | null;
  creator: PublicAssessment["creator"];
  /**
   * What the learner must fill in before starting, by the label the tutor gave
   * it ("Matric Number", "Employee ID"…). Empty when nothing is asked.
   */
  requestedInfo: string[];
  /** The assessment's own access token; starting it sends this as `token` when the link brought none. */
  accessToken: string | null;
  /** How many times one learner may take it; null when it sets no limit. */
  attemptsAllowed: number | null;
  /** The attempts the API lists with it, to count the signed-in learner's own. */
  attempts: LearnerAttempt[];
}

/** One go at the assessment, as far as counting what's left needs. */
export interface LearnerAttempt {
  userId: string | null;
  /** ISO. Null until it's handed in. */
  completedAt: string | null;
  /** ISO. When its time runs out. */
  expiresAt: string | null;
}

/** A question as the learner sees it. The right answers never leave the server. */
export type TakeQuestion =
  | {
      id: string;
      type: "multiple-choice";
      text: string;
      options: QuestionOption[];
    }
  | { id: string; type: "fill-in-the-blank"; text: string };

/** What starting an assessment hands back. */
export interface StartedAttempt {
  attemptId: string;
  /** ISO. When the clock stops, as the server counts it; null when there's no limit. */
  endsAt: string | null;
  /** In the order they are asked. */
  questions: TakeQuestion[];
}

/** What submitting an assessment hands back. */
export interface AssessmentOutcome {
  score: number;
  outOf: number;
  /** The API's own percentage; null to work it out from the score. */
  percent: number | null;
  /** Null when the assessment has no pass mark. */
  passed: boolean | null;
  /** ISO. When the attempt was started: the "Date Taken". */
  startedAt: string | null;
  /** ISO. When it was handed in: the "Time Completed". */
  submittedAt: string;
  durationSeconds: number;
}
