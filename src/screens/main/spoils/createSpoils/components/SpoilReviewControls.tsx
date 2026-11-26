"use client";

import type { FC } from "react";

import { useUploadSummary } from "@spt/store/uploadProgressStore";

import CreationIssuesModal from "../components/CreationIssuesModal";
import SpoilReviewModals from "../components/SpoilReviewModals";
import SpoilUploadProgressModal from "../components/SpoilUploadProgressModal";
import { useSpoilReviewControls } from "../hooks/useSpoilReviewControls";
import ReviewActionButtons from "../steps/components/ReviewActionButtons";

import type { SpoilTypeOption } from "../types";

interface Props {
  isEditMode?: boolean;
  spoilId?: number | string | null;
  selectedType: SpoilTypeOption;
  onPrevious: () => void;
  onSubmit: () => void | Promise<void>;
}

const SpoilReviewControls: FC<Props> = ({
  isEditMode = false,
  spoilId = null,
  selectedType,
  onPrevious,
  onSubmit,
}) => {
  const {
    creationFailures,
    recreatedLabels,
    retryingFailureId,
    isCreationIssuesModalOpen,
    handleRetryCreationFailure,
    handleCloseCreationIssues,
    isReviewModalOpen,
    isPublishCommunityModalOpen,
    isSchedulePremiereModalOpen,
    isCreateCommunityModalOpen,
    isCreateCommunitySuccessModalOpen,
    isSpoilScheduledModalOpen,
    scheduledDateTime,
    isSavingDraft,
    isPublishing,
    isScheduling,
    isCreatingCommunity,
    handlePublishClick,
    handleCloseModal,
    handleCreateCommunityFromReview,
    handleSkipCommunityFromReview,
    handlePublishCommunityOkay,
    handleSchedulePremiereClick,
    handleSaveToDraftClick,
    handleSchedulePremiereSubmit,
    handleCreateCommunity,
    handleSkipCommunity,
    handleSpoilScheduledClose,
    handleCreateCommunitySuccessClose,
    setIsPublishCommunityModalOpen,
    setIsSchedulePremiereModalOpen,
    setIsCreateCommunityModalOpen,
  } = useSpoilReviewControls({
    isEditMode,
    spoilId,
    selectedType,
    onPrevious,
    onSubmit,
  });

  const uploadSummary = useUploadSummary();
  const isSaving = isPublishing || isSavingDraft || isScheduling;
  // Only while files are still going up; afterwards the buttons fall back to
  // their plain busy label for the steps that follow.
  const uploadPercent =
    isSaving && uploadSummary.files.length > 0 && !uploadSummary.isSettled
      ? uploadSummary.percent
      : null;

  let uploadTitle = "Saving your Spoylz";
  if (isPublishing) uploadTitle = isEditMode ? "Updating your Spoylz" : "Publishing your Spoylz";
  else if (isSavingDraft) uploadTitle = "Saving your draft";
  else if (isScheduling) uploadTitle = "Scheduling your Spoylz";

  return (
    <>
      <ReviewActionButtons
        onPublish={handlePublishClick}
        onSchedulePremiere={handleSchedulePremiereClick}
        onSaveToDraft={handleSaveToDraftClick}
        isSavingDraft={isSavingDraft}
        isPublishing={isPublishing}
        isScheduling={isScheduling}
        uploadPercent={uploadPercent}
      />

      <SpoilUploadProgressModal
        open={isSaving}
        title={uploadTitle}
        summary={uploadSummary}
      />

      <SpoilReviewModals
        isReviewModalOpen={isReviewModalOpen}
        onCloseReviewModal={handleCloseModal}
        onCreateCommunityFromReview={handleCreateCommunityFromReview}
        onSkipCommunityFromReview={handleSkipCommunityFromReview}
        isPublishCommunityModalOpen={isPublishCommunityModalOpen}
        onClosePublishCommunityModal={() => setIsPublishCommunityModalOpen(false)}
        onPublishCommunityOkay={handlePublishCommunityOkay}
        isCreatingCommunity={isCreatingCommunity}
        isSchedulePremiereModalOpen={isSchedulePremiereModalOpen}
        onCloseSchedulePremiereModal={() => setIsSchedulePremiereModalOpen(false)}
        onSubmitSchedulePremiere={handleSchedulePremiereSubmit}
        isCreateCommunityModalOpen={isCreateCommunityModalOpen}
        onCloseCreateCommunityModal={() => setIsCreateCommunityModalOpen(false)}
        onCreateCommunity={handleCreateCommunity}
        onSkipCommunity={handleSkipCommunity}
        scheduledDateTime={scheduledDateTime}
        isSpoilScheduledModalOpen={isSpoilScheduledModalOpen}
        onCloseSpoilScheduledModal={handleSpoilScheduledClose}
        isCreateCommunitySuccessModalOpen={isCreateCommunitySuccessModalOpen}
        onCloseCreateCommunitySuccessModal={handleCreateCommunitySuccessClose}
      />

      <CreationIssuesModal
        open={isCreationIssuesModalOpen}
        failures={creationFailures}
        recreatedLabels={recreatedLabels}
        retryingFailureId={retryingFailureId}
        onRetry={handleRetryCreationFailure}
        onContinue={handleCloseCreationIssues}
      />
    </>
  );
};

export default SpoilReviewControls;
