/** Whether the signed-in learner has already sat the assessment. */
export type AttemptStatus = "not-taken" | "taken";

/** A public assessment, as the home page and the Assessment Spoylz page list it. */
export interface PublicAssessment {
  id: string;
  title: string;
  questionCount: number;
  timeLimitMinutes: number;
  /** ISO. When it stops taking answers. */
  expiresAt: string | null;
  /** The tutor who made it. */
  creator: { name: string; avatar: string | null } | null;
  participantCount: number;
  attempt: AttemptStatus;
}
