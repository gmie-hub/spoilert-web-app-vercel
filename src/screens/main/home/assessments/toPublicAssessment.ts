import type { PublicAssessment } from "./types";

/** One assessment as `GET /assessments` sends it (only the fields used here). */
export interface ApiAssessment {
  id: number;
  title: string;
  /** The questions it actually has. */
  total_questions: number | null;
  /** The count the creator set; can differ from the questions added. */
  no_of_questions: number | null;
  /** Minutes. */
  time_limit: number | null;
  expires_at: string | null;
  total_participants: number | null;
  /**
   * Not sent yet (only `tutor_id` is). Read the way the other endpoints send
   * a tutor, so the name and photo show as soon as the API includes it.
   */
  tutor?: {
    first_name?: string | null;
    last_name?: string | null;
    avatar?: string | null;
  } | null;
}

const toCount = (value: unknown) => {
  const count = Number(value);
  return Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
};

const toIsoDate = (value: string | null) => {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const toCreator = (tutor: ApiAssessment["tutor"]): PublicAssessment["creator"] => {
  const name = [tutor?.first_name, tutor?.last_name]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");

  return name ? { name, avatar: tutor?.avatar || null } : null;
};

/** The card's view of one assessment from the list. */
export const toPublicAssessment = (raw: ApiAssessment): PublicAssessment => ({
  id: String(raw.id),
  title: raw.title ?? "",
  questionCount: toCount(raw.total_questions ?? raw.no_of_questions),
  timeLimitMinutes: toCount(raw.time_limit),
  expiresAt: toIsoDate(raw.expires_at),
  creator: toCreator(raw.tutor),
  participantCount: toCount(raw.total_participants),
  // The list doesn't say whether the signed-in learner has sat it yet.
  attempt: "not-taken",
});
