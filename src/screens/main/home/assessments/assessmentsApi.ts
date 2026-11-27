import api from "@spt/utils/apiClient";

import { type ApiAssessment, toPublicAssessment } from "./toPublicAssessment";

import type { PublicAssessment } from "./types";

// Only what anyone may see and take: public, and published (not a draft or
// archived).
const PUBLIC_LIST_PARAMS = { accessibility: "public", status: "published" };

interface AssessmentsResponse {
  status?: boolean;
  message?: string;
  error?: string;
  /** Paginated: the assessments are in `data.data`. */
  data?: { data?: ApiAssessment[] } | null;
}

// The one place the public assessments are read from: `GET /assessments`. It
// feeds the home "Assessment" section and the Assessment Spoylz page.
//
// It is public, so a signed-out visitor calls it too; `skipLoginPrompt` keeps
// the login modal from opening on them if the API ever asks for a login. A
// signed-in learner's token still goes with it.
//
// It throws when the request fails, and the section shows the message.
export const fetchPublicAssessments = async (): Promise<PublicAssessment[]> => {
  try {
    const { data } = await api.get<AssessmentsResponse>("/assessments", {
      params: PUBLIC_LIST_PARAMS,
      skipLoginPrompt: true,
    });

    // The API can report a failure in a 200 body as well.
    if (data?.status === false) throw new Error(data.error ?? data.message);

    return (data?.data?.data ?? []).map(toPublicAssessment);
  } catch {
    // The API's own wording ("The GET method is not supported…") isn't for a
    // visitor's eyes on the home page.
    throw new Error("We couldn't load the assessments. Please try again later.");
  }
};
