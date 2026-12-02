"use client";

import { useRouter } from "next/navigation";

import Button from "@spt/components/button";
import { useCreateAssessmentStore } from "@spt/store/createAssessmentStore";

import { CREATE_ASSESSMENT_PATH } from "./content";
import { REVIEW_STEP } from "./publishProgress";
import UnfinishedPublishNotice from "./UnfinishedPublishNotice";
import { useUnfinishedPublish } from "./useUnfinishedPublish";

// On the pages that start a new assessment: one left half-published is pointed
// out, with the way back to finish it (its review, where the notice says
// what's left and the button sends it).
const UnfinishedAssessmentBanner = ({
  className = "",
}: {
  className?: string;
}) => {
  const router = useRouter();
  const { copy, title } = useUnfinishedPublish();

  if (!copy) return null;

  const finishPublishing = () => {
    useCreateAssessmentStore.getState().setStep(REVIEW_STEP);
    router.push(CREATE_ASSESSMENT_PATH);
  };

  return (
    <div className={className}>
      <UnfinishedPublishNotice copy={copy} title={title}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <Button className="w-full shrink-0 sm:w-auto" onClick={finishPublishing}>
            Finish Publishing
          </Button>
          <p className="text-sm leading-5 text-gray">
            Starting a new assessment will leave this one unfinished.
          </p>
        </div>
      </UnfinishedPublishNotice>
    </div>
  );
};

export default UnfinishedAssessmentBanner;
