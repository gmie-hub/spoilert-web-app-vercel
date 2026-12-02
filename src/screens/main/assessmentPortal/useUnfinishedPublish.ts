"use client";

import { useIsClient } from "@spt/screens/main/takeAssessment/useIsClient";
import { useCreateAssessmentStore } from "@spt/store/createAssessmentStore";

import { pendingPublishCopy } from "./publishProgress";

/**
 * An assessment this tab left half-published (created, but its questions or
 * participants didn't go through, or it isn't live yet), which can only be
 * finished from the draft. `copy` says what's left; it's null when there's
 * none, and until the tab's storage, where the draft lives, can be read (the
 * server can't see it).
 */
export const useUnfinishedPublish = () => {
  const isClient = useIsClient();
  const published = useCreateAssessmentStore((state) => state.published);
  const title = useCreateAssessmentStore((state) => state.overview.title);

  return { copy: isClient ? pendingPublishCopy(published) : null, title };
};
