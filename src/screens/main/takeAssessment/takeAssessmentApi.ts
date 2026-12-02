import { isAxiosError } from "axios";

import api from "@spt/utils/apiClient";

import {
  type ApiAssessmentDetail,
  toAssessmentOverview,
} from "./toAssessmentOverview";
import { toOutcome } from "./toOutcome";
import { toStartedAttempt } from "./toStartedAttempt";

import type {
  AssessmentOutcome,
  AssessmentOverview,
  StartedAttempt,
} from "./types";

// The one place a learner's attempt is read from and sent to.
//
// The overview comes from `GET /assessments/{id}`, the attempt from
// `POST /assessments/attempts/{id}/start`; each answer is saved as it is given,
// and once they all are the attempt is handed in and its result read. Each throws an `Error` with a
// readable message if the request fails (an assessment that has expired, a
// private one the learner wasn't invited to, one they have already taken); the
// page shows it.
//
// Each takes the `linkToken`, the one the assessment's link brought
// (`?token=`). It isn't a login: the learner logs in before starting, and their
// own token goes in `Authorization`. The link's goes in the body of the
// requests that need it (the start's `token`). Only while no one is logged in
// (reading the details) is it sent in the header instead (`guestToken`).
//
// The attempt belongs to the server: it should start the clock on `start`, hand
// back when it ends, and refuse answers that arrive after it.

const LOAD_FAILED = "We couldn't load this assessment. Please try again later.";
const START_FAILED = "We couldn't start the assessment. Please try again.";

// What the API says is shown when it's meant for the learner (a 4xx such as
// "already taken"); a server fault or a dropped connection isn't.
const apiMessageOf = (error: unknown) => {
  if (!isAxiosError(error)) return null;

  const status = error.response?.status ?? 0;
  const body = error.response?.data as { error?: unknown; message?: unknown };
  const message = [body?.error, body?.message].find(
    (value): value is string => typeof value === "string" && value.trim() !== "",
  );

  return status >= 400 && status < 500 && status !== 405 ? (message ?? null) : null;
};

const isLoginRequired = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 401;

const readableLoadError = (error: unknown) =>
  isLoginRequired(error)
    ? "Please log in to view this assessment."
    : (apiMessageOf(error) ?? LOAD_FAILED);

/**
 * One assessment's details; `null` when it doesn't exist or isn't open to them.
 * Someone with the link's token gets no login prompt.
 */
export const fetchAssessmentOverview = async (
  id: string,
  linkToken: string | null = null,
): Promise<AssessmentOverview | null> => {
  if (!id.trim()) return null;

  try {
    const { data } = await api.get<{
      status?: boolean;
      data?: ApiAssessmentDetail | null;
    }>(`/assessments/${encodeURIComponent(id)}`, {
      guestToken: linkToken,
      skipLoginPrompt: Boolean(linkToken),
    });

    const assessment = data?.status === false ? null : data?.data;
    return assessment ? toAssessmentOverview(assessment) : null;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;

    throw new Error(readableLoadError(error));
  }
};

interface StartOptions {
  /** What they filled in under "Before You Begin", by the label the tutor gave each detail. */
  info: Record<string, string>;
  linkToken: string | null;
  /** The assessment's own `access_token`, from its details. */
  assessmentToken: string | null;
  /** The assessment's, for when the response doesn't say when the attempt ends. */
  timeLimitMinutes: number;
}

/**
 * Starts the learner's attempt (`POST /assessments/attempts/{id}/start`) and
 * returns the questions and the end time.
 */
export const startAssessment = async (
  id: string,
  { info, linkToken, assessmentToken, timeLimitMinutes }: StartOptions,
): Promise<StartedAttempt> => {
  const body: Record<string, unknown> = {};

  // The API refuses a start without it ("The token field is required."): the
  // link's token, or the assessment's own when the link didn't bring one.
  const token = linkToken ?? assessmentToken;
  if (token) body.token = token;
  // The "Before You Begin" answers, under the assessment's own name for the
  // fields; rename it here if the API reads another.
  if (Object.keys(info).length > 0) body.additional_details = info;

  try {
    const { data } = await api.post<{
      status?: boolean;
      error?: string;
      message?: string;
      data?: unknown;
    }>(
      `/assessments/attempts/${encodeURIComponent(id)}/start`,
      body,
      { guestToken: linkToken },
    );

    // The API can report a failure in a 200 body as well.
    if (data?.status === false) {
      throw new Error(data.error || data.message || START_FAILED);
    }

    const started = toStartedAttempt(data?.data, timeLimitMinutes);
    // Every answer is saved against the attempt, so there's nothing to run
    // without one.
    if (!started.attemptId) throw new Error(START_FAILED);

    return started;
  } catch (error) {
    if (!isAxiosError(error) && error instanceof Error) throw error;
    if (isLoginRequired(error)) {
      throw new Error("Please log in to start this assessment.");
    }

    throw new Error(apiMessageOf(error) ?? START_FAILED);
  }
};

const SAVE_FAILED = "We couldn't save your answer. Check your connection.";

/**
 * Saves one answer to the attempt (`POST /assessments/attempts/answers/{attemptId}/save`).
 * `answer` is the option's text for a multiple choice, or what was typed.
 */
export const saveAnswer = async (
  attemptId: string,
  questionId: string,
  answer: string,
  linkToken: string | null,
) => {
  try {
    const { data } = await api.post<{
      status?: boolean;
      error?: string;
      message?: string;
    }>(
      `/assessments/attempts/answers/${encodeURIComponent(attemptId)}/save`,
      {
        // The API's ids are numbers.
        question_id: /^\d+$/.test(questionId) ? Number(questionId) : questionId,
        answer,
      },
      { guestToken: linkToken },
    );

    if (data?.status === false) {
      throw new Error(data.error || data.message || SAVE_FAILED);
    }
  } catch (error) {
    if (!isAxiosError(error) && error instanceof Error) throw error;

    throw new Error(apiMessageOf(error) ?? SAVE_FAILED);
  }
};

const SUBMIT_FAILED = "We couldn't submit your assessment. Please try again.";

/**
 * Hands in the attempt (`POST /assessments/attempts/submit/{attemptId}`), once
 * every answer has been saved.
 */
export const submitAttempt = async (
  attemptId: string,
  linkToken: string | null,
) => {
  try {
    const { data } = await api.post<{
      status?: boolean;
      error?: string;
      message?: string;
    }>(
      `/assessments/attempts/submit/${encodeURIComponent(attemptId)}`,
      undefined,
      { guestToken: linkToken },
    );

    if (data?.status === false) {
      throw new Error(data.error || data.message || SUBMIT_FAILED);
    }
  } catch (error) {
    if (!isAxiosError(error) && error instanceof Error) throw error;
    if (isLoginRequired(error)) {
      throw new Error("Please log in to submit this assessment.");
    }

    throw new Error(apiMessageOf(error) ?? SUBMIT_FAILED);
  }
};

const RESULT_FAILED = "We couldn't get your result. Please try again.";

/**
 * The attempt's result (`GET /assessments/attempts/results?assessment_attempt_id=…`),
 * read once it has been handed in.
 */
export const fetchAttemptResult = async ({
  attemptId,
  questionCount,
  startedAt,
  linkToken,
}: {
  attemptId: string;
  questionCount: number;
  startedAt: string | null;
  linkToken: string | null;
}): Promise<AssessmentOutcome> => {
  try {
    const { data } = await api.get<{
      status?: boolean;
      error?: string;
      message?: string;
      data?: unknown;
    }>("/assessments/attempts/results", {
      params: { assessment_attempt_id: attemptId },
      guestToken: linkToken,
    });

    if (data?.status === false) {
      throw new Error(data.error || data.message || RESULT_FAILED);
    }

    const outcome = toOutcome(data?.data, { attemptId, questionCount, startedAt });
    if (!outcome) throw new Error(RESULT_FAILED);

    return outcome;
  } catch (error) {
    if (!isAxiosError(error) && error instanceof Error) throw error;
    if (isLoginRequired(error)) {
      throw new Error("Please log in to see your result.");
    }

    throw new Error(apiMessageOf(error) ?? RESULT_FAILED);
  }
};
