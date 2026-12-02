import {
  type AssessmentType,
  isKnownAssessmentType,
  toAssessmentTypeValue,
} from "@spt/screens/main/assessmentPortal/content";
import { typeAskingFor } from "@spt/screens/main/assessmentPortal/overviewFields";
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
  /**
   * What the learner is asked for before starting: a list, or (as the create
   * flow sends it) an object of labels by key.
   */
  additional_details?: unknown[] | Record<string, unknown> | null;
  type?: { slug?: string | null } | null;
  questions?: { type?: string | null; question_type?: string | null }[] | null;
}

const toCamel = (key: string) =>
  key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());

// Where the API's name for a detail differs from the create flow's key.
const DETAIL_ALIASES: Record<string, string> = { jobTitle: "jobRole" };

// The answers to the type's questions, keyed the way the create flow keys them.
const toDetails = (
  raw: ApiAssessmentDetail["details"],
): Record<string, string> => {
  const details: Record<string, string> = {};

  Object.entries(raw ?? {}).forEach(([key, value]) => {
    if (typeof value !== "string" && typeof value !== "number") return;

    const camel = toCamel(key);
    details[DETAIL_ALIASES[camel] ?? camel] = String(value).trim();
  });

  return details;
};

// "job_promotion" → "job-promotion". The details response doesn't name the
// type yet (only its `assessment_type_id`), so until it does, the type is the
// one whose questions its details answer, else "Other".
const toType = (
  slug: string | null | undefined,
  details: Record<string, string>,
): AssessmentType =>
  toAssessmentTypeValue(slug) || typeAskingFor(Object.keys(details)) || "other";

// "Other" asks for one "Institution or Organization"; the API files it under
// `organization`. A type the app doesn't know is asked the same.
const withOtherAnswers = (
  details: Record<string, string>,
  type: AssessmentType,
) => {
  const asksLikeOther = type === "other" || !isKnownAssessmentType(type);
  const name = details.organization || details.institution;

  return asksLikeOther && !details.institutionOrOrganization && name
    ? { ...details, institutionOrOrganization: name }
    : details;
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

// A list whose items are the label itself or an object carrying it, or an
// object of labels by key ({ matric_number: "Matric Number" }).
const requestedInfoItems = (raw: ApiAssessmentDetail["additional_details"]) => {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object") return Object.values(raw);
  return [];
};

const toRequestedInfo = (raw: ApiAssessmentDetail["additional_details"]) =>
  requestedInfoItems(raw)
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
  let trueFalse = 0;

  (questions ?? []).forEach((question) => {
    const kind = (question?.type ?? question?.question_type ?? "").toLowerCase();

    if (kind.includes("blank") || kind.includes("fill")) fillInTheBlank += 1;
    else if (kind.includes("choice") || kind.includes("mcq")) multipleChoice += 1;
    else if (kind.includes("true") || kind.includes("bool")) trueFalse += 1;
  });

  return { multipleChoice, fillInTheBlank, trueFalse };
};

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
 * draft, or archived. One past its expiry is kept, so its page can show what
 * it was and say that it has expired.
 */
export const toAssessmentOverview = (
  raw: ApiAssessmentDetail,
): AssessmentOverview | null => {
  if (raw.status && !OPEN_STATUSES.has(raw.status)) return null;

  const base = toPublicAssessment(raw);
  const answers = toDetails(raw.details);
  const type = toType(raw.type?.slug, answers);
  const details = withOtherAnswers(answers, type);
  const { multipleChoice, fillInTheBlank, trueFalse } = countQuestionTypes(
    raw.questions,
  );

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
    trueFalseCount: trueFalse,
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
