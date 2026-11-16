export const ASSESSMENTS_CREATED_PATH = "/profile/assessment-created";

/** An assessment's page, optionally opened on one of its tabs. */
export const assessmentPath = (id: string, tab?: string) =>
  `${ASSESSMENTS_CREATED_PATH}/${encodeURIComponent(id)}${tab ? `?tab=${tab}` : ""}`;

/** One person's result for an assessment. */
export const resultPath = (assessmentId: string, resultId: string) =>
  `${ASSESSMENTS_CREATED_PATH}/${encodeURIComponent(assessmentId)}/results/${encodeURIComponent(resultId)}`;
