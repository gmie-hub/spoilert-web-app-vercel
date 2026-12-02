"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import DeleteConfirmationModal from "@spt/components/deleteConfirmationModal";
import { useCreateAssessmentStore } from "@spt/store/createAssessmentStore";

import { CREATE_ASSESSMENT_PATH } from "./content";
import { InfoIcon } from "./icons";
import { useUnfinishedPublish } from "./useUnfinishedPublish";

/**
 * Starts a new assessment from an empty draft. While one is half-published it
 * asks first: clearing the draft leaves no way to finish that one here. Render
 * `confirmModal` on the page.
 */
export const useStartNewAssessment = () => {
  const router = useRouter();
  const { copy, title } = useUnfinishedPublish();
  const [confirming, setConfirming] = useState(false);

  const begin = () => {
    useCreateAssessmentStore.getState().reset();
    router.push(CREATE_ASSESSMENT_PATH);
  };

  const start = () => {
    if (copy) setConfirming(true);
    else begin();
  };

  const name = title.trim() ? `“${title.trim()}”` : "Your last assessment";

  const confirmModal = (
    <DeleteConfirmationModal
      open={confirming && copy !== null}
      title="Start A New Assessment?"
      description={
        copy
          ? `${name} was created, but ${copy.missing}. If you start a new one, you won't be able to finish it here.`
          : ""
      }
      icon={<InfoIcon size={56} className="text-yellow" />}
      confirmLabel="Start New Assessment"
      onConfirm={() => {
        setConfirming(false);
        begin();
      }}
      onCancel={() => setConfirming(false)}
    />
  );

  return { start, confirmModal };
};
