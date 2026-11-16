import type { PublicAssessment } from "@spt/screens/main/home/assessments/types";

/**
 * An assessment as the signed-in learner's My Assessments page lists it: the
 * details the public card shows, plus the result once it has been taken.
 * `attempt` decides the tab: "not-taken" or "taken" (Completed).
 */
export interface MyAssessment extends PublicAssessment {
  /** Percent scored, 0 to 100. Only once the assessment has been taken. */
  scorePercent: number | null;
  /** ISO. When it was handed in. Only once the assessment has been taken. */
  submittedAt: string | null;
}
