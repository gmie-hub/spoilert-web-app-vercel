import {
  ASSESSMENT_TYPES,
  type AssessmentType,
} from "@spt/screens/main/assessmentPortal/content";
import {
  type ApiAssessment,
  toPublicAssessment,
} from "@spt/screens/main/home/assessments/toPublicAssessment";

import type { AssessmentOverview } from "./types";

/** One assessment as `GET /assessments/{id}` sends it (the fields used here). */
export interface ApiAssessmentDetail extends ApiAssessment {
  description?: string | null;
  instruction?: string | null;
  status?: string | null;
  published_at?: string | null;
  created_at?: string | null;
  /** When a scheduled assessment opens. */
  premier_at?: string | null;
  /** Sent back when starting it. */
  access_token?: string | null;
  attempts_allowed?: number | string | null;
  /** The signed-in learner's attempts (each names its user, so they're matched). */
  attempts?:
    | {
        user_id?: number | string | null;
        completed_at?: string | null;
        expires_at?: string | null;
      }[]
    | null;
  /** The type's questions (company, course_code…), in snake_case. */
  details?: Record<string, unknown> | null;
  /** What the learner is asked for before starting. */
  additional_details?: unknown[] | null;
  type?: { slug?: string | null } | null;
  questions?: { type?: string | null; question_type?: string | null }[] | null;
}

const TYPE_VALUES = new Set<string>(ASSESSMENT_TYPES.map(({ value }) => value));

// "job_promotion" → "job-promotion"; anything unknown counts as "Other".
const toType = (slug: string | null | undefined): AssessmentType => {
  const value = (slug ?? "").trim().toLowerCase().replace(/_/g, "-");
  return TYPE_VALUES.has(value) ? (value as AssessmentType) : "other";
};

const toCamel = (key: string) =>
  key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());

// Where the API's name for a detail differs from the create flow's key.
const DETAIL_ALIASES: Record<string, string> = { jobTitle: "jobRole" };

const toDetails = (
  raw: ApiAssessmentDetail["details"],
  type: AssessmentType,
): Record<string, string> => {
  const details: Record<string, string> = {};

  Object.entries(raw ?? {}).forEach(([key, value]) => {
    if (typeof value !== "string" && typeof value !== "number") return;

    const camel = toCamel(key);
    details[DETAIL_ALIASES[camel] ?? camel] = String(value).trim();
  });

  // "Other" asks for one "Institution or Organization"; the API files it under
  // `organization`.
  if (type === "other" && !details.institutionOrOrganization) {
    const name = details.organization || details.institution;
    if (name) details.institutionOrOrganization = name;
  }

  return details;
};

// Who it is for, shown under the title: the first of these the type asked for.
const ORGANIZATION_KEYS = [
  "company",
  "institution",
  "organization",
  "institutionOrOrganization",
  "certificationProvider",
];

const toOrganization = (details: Record<string, string>) =>
  ORGANIZATION_KEYS.map((key) => details[key]).find(Boolean) ?? null;

// Each item is either the label itself or an object carrying it.
const toRequestedInfo = (raw: ApiAssessmentDetail["additional_details"]) =>
  (Array.isArray(raw) ? raw : [])
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (!item || typeof item !== "object") return "";

      const { label, name, title } = item as Record<string, unknown>;
      const text = [label, name, title].find((value) => typeof value === "string");
      return typeof text === "string" ? text.trim() : "";
    })
    .filter(Boolean);

const countQuestionTypes = (questions: ApiAssessmentDetail["questions"]) => {
  let multipleChoice = 0;
  let fillInTheBlank = 0;

  (questions ?? []).forEach((question) => {
    const kind = (question?.type ?? question?.question_type ?? "").toLowerCase();

    if (kind.includes("blank") || kind.includes("fill")) fillInTheBlank += 1;
    else if (kind.includes("choice") || kind.includes("mcq")) multipleChoice += 1;
  });

  return { multipleChoice, fillInTheBlank };
};

const hasEnded = (expiresAt: string | null) =>
  !!expiresAt && new Date(expiresAt).getTime() <= Date.now();

const toIsoDate = (value: string | null | undefined) => {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

// A whole number above zero; anything else means no limit is set.
const toAttemptsAllowed = (value: ApiAssessmentDetail["attempts_allowed"]) => {
  const count = Number(value);
  return Number.isInteger(count) && count > 0 ? count : null;
};

// A scheduled one is shown too, with its countdown, until it opens.
const OPEN_STATUSES = new Set(["published", "scheduled"]);

/**
 * The learner's view of one assessment, or null when it isn't open: still a
 * draft, archived, or past its expiry.
 */
export const toAssessmentOverview = (
  raw: ApiAssessmentDetail,
): AssessmentOverview | null => {
  if (raw.status && !OPEN_STATUSES.has(raw.status)) return null;

  const base = toPublicAssessment(raw);
  if (hasEnded(base.expiresAt)) return null;

  const type = toType(raw.type?.slug);
  const details = toDetails(raw.details, type);
  const { multipleChoice, fillInTheBlank } = countQuestionTypes(raw.questions);

  return {
    id: base.id,
    title: base.title,
    type,
    organization: toOrganization(details),
    details,
    description: raw.description ?? "",
    instruction: raw.instruction ?? "",
    questionCount: base.questionCount,
    multipleChoiceCount: multipleChoice,
    fillInTheBlankCount: fillInTheBlank,
    timeLimitMinutes: base.timeLimitMinutes,
    publishedAt: toIsoDate(raw.published_at ?? raw.created_at),
    premiereAt: toIsoDate(raw.premier_at),
    expiresAt: base.expiresAt,
    creator: base.creator,
    requestedInfo: toRequestedInfo(raw.additional_details),
    accessToken: raw.access_token?.trim() || null,
    attemptsAllowed: toAttemptsAllowed(raw.attempts_allowed),
    attempts: (raw.attempts ?? []).map((attempt) => ({
      userId:
        attempt?.user_id === null || attempt?.user_id === undefined
          ? null
          : String(attempt.user_id),
      completedAt: toIsoDate(attempt?.completed_at),
      expiresAt: toIsoDate(attempt?.expires_at),
    })),
  };
};
