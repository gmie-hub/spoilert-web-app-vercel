import type {
  AssessmentAccess,
  AssessmentType,
  QuestionType,
} from "@spt/screens/main/assessmentPortal/content";
import type {
  AssessmentQuestion,
  Participant,
} from "@spt/store/createAssessmentStore";

export type AssessmentStatus = "active" | "scheduled" | "expired" | "draft";

/** One assessment in the tutor's list. */
export interface CreatedAssessment {
  id: string;
  title: string;
  type: AssessmentType;
  /** Who it is for: the company, institution or organisation. */
  organization: string | null;
  questionCount: number;
  timeLimitMinutes: number;
  status: AssessmentStatus;
  participantCount: number;
  /** ISO. When it stops taking answers; shown for active and expired ones. */
  expiresAt: string | null;
  /** ISO. When a scheduled one goes live. */
  scheduledFor: string | null;
  /** ISO. When a draft was last saved. */
  updatedAt: string | null;
}

export type ParticipantStatus = "completed" | "not-started";

/** Someone invited to a private assessment, and how far they have got. */
export interface AssessmentParticipant extends Participant {
  /** ISO. When they were added. */
  addedAt: string;
  status: ParticipantStatus;
}

/** One person's finished attempt, as a row of the Results tab. */
export interface AssessmentResult {
  id: string;
  name: string;
  email: string;
  /** What they gave as their job role, when the assessment asks for one. */
  jobRole: string | null;
  score: number;
  outOf: number;
  /** ISO. When they finished. */
  takenAt: string;
  status: ParticipantStatus;
}

/** How one question was answered. */
export interface ResultAnswer {
  id: string;
  text: string;
  type: QuestionType;
  correct: boolean;
  /** What they put; null when they left it blank. */
  answered: string | null;
  correctAnswer: string;
}

/** One person's attempt in full, opened from the Results tab. */
export interface AssessmentResultDetail extends AssessmentResult {
  durationSeconds: number;
  /** What they filled in before starting, under the name it was asked by. */
  info: { label: string; value: string }[];
  /** In the order the questions were asked. */
  answers: ResultAnswer[];
}

export interface AssessmentSubmission {
  id: string;
  name: string;
  /** ISO. */
  submittedAt: string;
  score: number;
  outOf: number;
}

export interface AssessmentStats {
  totalParticipants: number;
  /** A percentage; null until someone has finished. */
  averageScore: number | null;
  completed: number;
  notStarted: number;
}

/** One assessment opened from the list. */
export interface AssessmentDetail extends CreatedAssessment {
  /** ISO. */
  createdAt: string;
  access: AssessmentAccess;
  /** Where anyone can open a public assessment; null when it has none. */
  link: string | null;
  /**
   * The answers to the questions the type asks (course code, company…),
   * keyed the way the create flow keys them.
   */
  details: Record<string, string>;
  description: string;
  instruction: string;
  /** What participants are asked to fill in before starting; empty for nothing. */
  requestedInfo: string[];
  /** In the order they are asked. Needed to open the assessment for editing. */
  questions: AssessmentQuestion[];
  /** Who was invited; only a private assessment has any. */
  participants: AssessmentParticipant[];
  stats: AssessmentStats;
  /** The latest few, newest first. */
  recentSubmissions: AssessmentSubmission[];
}
