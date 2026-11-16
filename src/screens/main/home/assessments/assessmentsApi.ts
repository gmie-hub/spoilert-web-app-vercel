import type { PublicAssessment } from "./types";

// The one place the public assessments are read from.
//
// The app has no assessment endpoint yet, so there is nothing to read and this
// resolves with no assessments, which keeps the home section hidden. When the
// endpoint exists, call it here and return only the assessments that are public
// and published, in the shape of `types.ts`. Throw if the request fails; the
// Assessment Spoylz page shows the error.
export const fetchPublicAssessments = async (): Promise<PublicAssessment[]> =>
  [];
