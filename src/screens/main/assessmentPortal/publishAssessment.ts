import {
  type AssessmentQuestion,
  type PublishProgress,
  useCreateAssessmentStore,
} from "@spt/store/createAssessmentStore";
import api from "@spt/utils/apiClient";

import { type ApiResponse, apiMessageOf, failureIn, toApiId } from "./apiErrors";
import { getOverviewFields } from "./overviewFields";
import { saveAssessmentParticipants } from "./participantsApi";

import type { AssessmentAccess } from "./content";

/** When a scheduled assessment goes live, in the creator's own timezone. */
export interface Premiere {
  /** yyyy-mm-dd, as a date input gives it. */
  date: string;
  /** HH:mm (24 hour), as a time input gives it. */
  time: string;
}

// The one place an assessment is published or scheduled from, in up to four
// steps:
// 1. `POST /assessments` creates it;
// 2. `POST /assessments/questions` adds its questions;
// 3. for a private one, the participants on its list are added
//    (`participantsApi.ts`);
// 4. `PATCH /assessments/status/{id}` `{ status: "published" }` makes it live
//    (at its premiere, when scheduled). Last, so no one can take it before
//    everything else is in.
// Pass a premiere to schedule it; leave it out to publish straight away. Throws
// an `Error` with a readable message; the Review step shows it and stays where
// it is.
//
// The draft notes each step as it goes through (`published`), so after a
// failure the next try carries on from the step that failed: the assessment is
// never created twice, nor its questions sent twice. `publishProgress.ts` says
// what that means for the creator.

const PUBLISH_FAILED = "We couldn't publish your assessment. Please try again.";
const QUESTIONS_FAILED =
  "Your assessment was created, but its questions couldn't be saved. Please try again.";
const PARTICIPANTS_FAILED =
  "Your assessment was created, but its participants couldn't be added. Please try again.";
const STATUS_FAILED =
  "Your assessment was saved, but it couldn't be published. Please try again.";
const SCHEDULE_FAILED =
  "Your assessment was saved, but it couldn't be scheduled. Please try again.";

/**
 * Our own wording for a failure, as opposed to the API's reason (which the
 * Review step shows as well, since it says what to fix).
 */
export const isOwnPublishMessage = (message: string) =>
  [
    PUBLISH_FAILED,
    QUESTIONS_FAILED,
    PARTICIPANTS_FAILED,
    STATUS_FAILED,
    SCHEDULE_FAILED,
  ].includes(message);

// "targetRole" → "target_role".
const toSnake = (key: string) =>
  key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

// Where the API's name for a detail differs from the create flow's key; the
// reverse of what `toAssessmentOverview` reads back.
const DETAIL_API_KEYS: Record<string, string> = {
  jobRole: "job_title",
  institutionOrOrganization: "organization",
};

// Only the chosen type's own questions (answers to another type's are kept on
// the draft in case the creator switches back), and only those filled in.
const toApiDetails = (type: string, details: Record<string, string>) =>
  Object.fromEntries(
    getOverviewFields(type)
      .map(({ key }) => [
        DETAIL_API_KEYS[key] ?? toSnake(key),
        (details[key] ?? "").trim(),
      ])
      .filter(([, value]) => value !== ""),
  );

// The details each participant is asked for before starting, by a snake_case
// key: { matric_number: "Matric Number" }. Empty when none are asked for.
const toApiAdditionalDetails = (
  requestInfo: boolean,
  fields: { label: string; selected: boolean }[],
) =>
  Object.fromEntries(
    (requestInfo ? fields : [])
      .filter((field) => field.selected && field.label.trim() !== "")
      .map(({ label }) => [
        label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, ""),
        label.trim(),
      ]),
  );

/** "2026-12-01" and "18:00" → "2026-12-01 18:00:00", the API's format. */
const toApiDateTime = (date: string, time: string) => `${date} ${time}:00`;

const toApiQuestion = (question: AssessmentQuestion, index: number) => {
  const base = {
    question: question.text.trim(),
    points: question.points,
    position: index + 1,
  };

  if (question.type === "fill-in-the-blank") {
    return { type: "fill_in_the_blank", ...base, answer: question.answer.trim() };
  }

  // The right answer goes as the option's text, as the options do.
  const answer =
    question.options.find((option) => option.id === question.correctOptionId)
      ?.text ?? "";

  return {
    type: "multiple_choice",
    ...base,
    options: question.options.map((option) => option.text.trim()),
    answer: answer.trim(),
  };
};

// The new assessment's id, wherever the response puts it.
const createdIdOf = (data: unknown): string | null => {
  const body = data as {
    id?: unknown;
    assessment?: { id?: unknown } | null;
    data?: { id?: unknown } | null;
  } | null;
  const id = body?.id ?? body?.assessment?.id ?? body?.data?.id;

  return typeof id === "number" || (typeof id === "string" && id.trim())
    ? String(id)
    : null;
};

const createAssessment = async (
  typeId: string,
  premiere: Premiere | undefined,
  accessibility: AssessmentAccess,
): Promise<string> => {
  const { type, overview, questions } = useCreateAssessmentStore.getState();

  const body: Record<string, unknown> = {
    assessment_type_id: toApiId(typeId),
    title: overview.title.trim(),
    description: overview.description.trim(),
    instruction: overview.instruction.trim(),
    details: toApiDetails(type ?? "", overview.details),
    additional_details: toApiAdditionalDetails(
      overview.requestInfo,
      overview.infoFields,
    ),
    no_of_questions: questions.length,
    time_limit: Number(overview.timeLimit),
    accessibility,
    expires_at: toApiDateTime(overview.expiryDate, overview.expiryTime),
  };

  // When it goes live, for one that is scheduled.
  if (premiere) body.premier_at = toApiDateTime(premiere.date, premiere.time);

  let data: ApiResponse;

  try {
    ({ data } = await api.post<ApiResponse>("/assessments", body));
  } catch (error) {
    throw new Error(apiMessageOf(error) ?? PUBLISH_FAILED);
  }

  const failure = failureIn(data);
  if (failure) throw new Error(failure);

  const id = createdIdOf(data?.data);
  // Its questions are added against the id, so there's no going on without one.
  if (!id) throw new Error(PUBLISH_FAILED);

  return id;
};

const addQuestions = async (assessmentId: string) => {
  const { questions } = useCreateAssessmentStore.getState();

  let data: ApiResponse;

  try {
    ({ data } = await api.post<ApiResponse>("/assessments/questions", {
      assessment_id: toApiId(assessmentId),
      questions: questions.map(toApiQuestion),
    }));
  } catch (error) {
    throw new Error(apiMessageOf(error) ?? QUESTIONS_FAILED);
  }

  const failure = failureIn(data);
  if (failure) throw new Error(failure);
};

// Makes it live; a scheduled one goes live at the premiere it was created with.
const setPublishedStatus = async (
  assessmentId: string,
  failedMessage: string,
) => {
  let data: ApiResponse;

  try {
    ({ data } = await api.patch<ApiResponse>(
      `/assessments/status/${encodeURIComponent(assessmentId)}`,
      { status: "published" },
    ));
  } catch (error) {
    throw new Error(apiMessageOf(error) ?? failedMessage);
  }

  const failure = failureIn(data);
  if (failure) throw new Error(failure);
};

interface PublishOptions {
  /**
   * The chosen type's id (from `GET /assessments/types`). Only asked for when
   * the assessment is created, so a retry doesn't depend on the list.
   */
  resolveTypeId: () => Promise<string>;
  /**
   * Set to schedule it rather than publish it straight away. Ignored once the
   * assessment exists: it was sent when it was created.
   */
  premiere?: Premiere;
}

/**
 * Publishes the draft, or finishes a Publish that failed part of the way. When
 * it resolves, the draft's `published` says it all went through.
 */
export const publishAssessment = async ({
  resolveTypeId,
  premiere,
}: PublishOptions): Promise<void> => {
  const { editingId, access, setPublished } =
    useCreateAssessmentStore.getState();

  // There's no endpoint for changing an existing assessment yet, and creating
  // it again would leave two.
  if (editingId) {
    throw new Error("Saving changes to an assessment isn't available yet.");
  }

  // Created by an earlier try that failed further on.
  let progress: PublishProgress | null =
    useCreateAssessmentStore.getState().published;

  if (!progress) {
    const accessibility = access ?? "public";
    const assessmentId = await createAssessment(
      await resolveTypeId(),
      premiere,
      accessibility,
    );

    progress = {
      assessmentId,
      premiere: premiere ?? null,
      accessibility,
      questionsSent: false,
      participantsSent: false,
      statusSent: false,
    };
    setPublished(progress);
  }

  if (!progress.questionsSent) {
    await addQuestions(progress.assessmentId);

    progress = { ...progress, questionsSent: true };
    setPublished(progress);
  }

  // Who it was created for decides, not the draft's current choice: the list
  // is kept while the draft is public, in case the creator switches back.
  if (progress.accessibility === "private" && !progress.participantsSent) {
    await saveAssessmentParticipants(
      progress.assessmentId,
      // As the list stands now: after a failure the creator may have fixed it.
      useCreateAssessmentStore.getState().participants,
      PARTICIPANTS_FAILED,
    );

    progress = { ...progress, participantsSent: true };
    setPublished(progress);
  }

  if (!progress.statusSent) {
    await setPublishedStatus(
      progress.assessmentId,
      progress.premiere ? SCHEDULE_FAILED : STATUS_FAILED,
    );

    progress = { ...progress, statusSent: true };
    setPublished(progress);
  }
};
