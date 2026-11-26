/** The page that lists every public assessment. */
export const PUBLIC_ASSESSMENTS_PATH = "/assessments";

/**
 * One assessment's own page: its details, and where a learner starts it. The
 * mobile app opens it too, so its shape is fixed: `/assessment?id=23`, with
 * `&token=…` only when the link carries one.
 */
export const ASSESSMENT_PAGE_PATH = "/assessment";

export const assessmentIntroPath = (
  id: string,
  { token, email }: { token?: string | null; email?: string | null } = {},
) => {
  const params = new URLSearchParams({ id });

  if (token) params.set("token", token);
  // A private assessment's invitation carries the invited address.
  if (email) params.set("email", email);

  return `${ASSESSMENT_PAGE_PATH}?${params.toString()}`;
};

// The attempt's own pages sit under the list's path: /assessments/23/take.
const attemptPath = (id: string) =>
  `${PUBLIC_ASSESSMENTS_PATH}/${encodeURIComponent(id)}`;

/** The questions, once the learner has started. */
export const assessmentQuestionsPath = (id: string) => `${attemptPath(id)}/take`;

/** The score, once the learner has submitted. */
export const assessmentResultPath = (id: string) => `${attemptPath(id)}/result`;
