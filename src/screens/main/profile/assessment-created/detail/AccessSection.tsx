"use client";

import { useState } from "react";

import toast from "react-hot-toast";

import type { AssessmentAccess } from "@spt/screens/main/assessmentPortal/content";

import { useChangeAssessmentAccess } from "../useAssessments";

import AccessCard from "./AccessCard";
import { AccessChangedModal, ChangeAccessModal } from "./AccessChangeModals";

interface AccessSectionProps {
  assessmentId: string;
  access: AssessmentAccess;
}

// The Access card and the two dialogs that go with it: one asking whether to
// really change who can take the assessment, and one saying it has been done.
const AccessSection = ({ assessmentId, access }: AccessSectionProps) => {
  const { mutateAsync, isPending } = useChangeAssessmentAccess(assessmentId);

  const [asking, setAsking] = useState<AssessmentAccess | null>(null);
  const [changed, setChanged] = useState<AssessmentAccess | null>(null);

  const handleConfirm = async () => {
    if (!asking) return;

    try {
      await mutateAsync(asking);
      setChanged(asking);
      setAsking(null);
    } catch {
      toast.error("We couldn't change the access. Please try again.", {
        id: "assessment-access",
      });
    }
  };

  return (
    <>
      <AccessCard access={access} onSelect={setAsking} />

      {asking && (
        <ChangeAccessModal
          access={asking}
          isLoading={isPending}
          onConfirm={handleConfirm}
          onClose={() => setAsking(null)}
        />
      )}

      {changed && (
        <AccessChangedModal access={changed} onDone={() => setChanged(null)} />
      )}
    </>
  );
};

export default AccessSection;
