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
  timeLimitMinutes: number;
  /** ISO. When it stops taking answers. */
  expiresAt: string | null;
  creator: PublicAssessment["creator"];
  /**
   * What the learner must fill in before starting, by the label the tutor gave
   * it ("Matric Number", "Employee ID"…). Empty when nothing is asked.
   */
  requestedInfo: string[];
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
  /** ISO. When the clock stops, as the server counts it. */
  endsAt: string;
  /** In the order they are asked. */
  questions: TakeQuestion[];
}

/** What submitting an assessment hands back. */
export interface AssessmentOutcome {
  score: number;
  outOf: number;
  /** Null when the assessment has no pass mark. */
  passed: boolean | null;
  /** ISO. */
  submittedAt: string;
  durationSeconds: number;
}
