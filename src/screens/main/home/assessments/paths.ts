/** The page that lists every public assessment. */
export const PUBLIC_ASSESSMENTS_PATH = "/assessments";

/** One assessment's own page: its details, and where a learner starts it. */
export const assessmentIntroPath = (id: string) =>
  `${PUBLIC_ASSESSMENTS_PATH}/${encodeURIComponent(id)}`;

/** The questions, once the learner has started. */
export const assessmentQuestionsPath = (id: string) =>
  `${assessmentIntroPath(id)}/take`;

/** The score, once the learner has submitted. */
export const assessmentResultPath = (id: string) =>
  `${assessmentIntroPath(id)}/result`;
