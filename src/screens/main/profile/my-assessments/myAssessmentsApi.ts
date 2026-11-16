import type { MyAssessment } from "./types";

// The one place the learner's own assessments are read from.
//
// The app has no assessment endpoint yet, so there is nothing to read and this
// resolves with no assessments; the page shows its empty state. When the
// endpoint exists, call it here and return every assessment the signed-in
// learner has been given or has sat (both tabs come from this one list, told
// apart by `attempt`), in the shape of `types.ts`. Throw if the request fails;
// the page shows the error.
export const fetchMyAssessments = async (): Promise<MyAssessment[]> => [];
