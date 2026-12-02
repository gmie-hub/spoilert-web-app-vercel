"use client";

import { useEffect, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import Button from "@spt/components/button";
import { assessmentPath } from "@spt/screens/main/profile/assessment-created/paths";
import { useRefreshCreatedAssessments } from "@spt/screens/main/profile/assessment-created/useAssessments";
import { useCreateAssessmentStore } from "@spt/store/createAssessmentStore";

import { fetchAssessmentTypes } from "./assessmentTypesApi";
import { ASSESSMENT_PORTAL_PATH, questionListLabel } from "./content";
import { formatDate, formatTime } from "./formatters";
import { getReviewRows } from "./overviewFields";
import {
  type Premiere,
  isOwnPublishMessage,
  publishAssessment,
} from "./publishAssessment";
import {
  OVERVIEW_STEP,
  PARTICIPANTS_STEP,
  QUESTIONS_STEP,
  TYPE_STEP,
  assessmentLink,
  isFullyPublished,
  isStepSaved,
  pendingPublishCopy,
} from "./publishProgress";
import PublishSuccessModal from "./PublishSuccessModal";
import {
  EditButton,
  type ReviewItem,
  ReviewRow,
  SectionBar,
  SummaryBox,
} from "./ReviewParts";
import SchedulePremiereModal from "./SchedulePremiereModal";
import StepHeading from "./StepHeading";
import UnfinishedPublishNotice from "./UnfinishedPublishNotice";
import { ASSESSMENT_TYPES_QUERY_KEY } from "./useAssessmentTypes";

interface ReviewStepProps {
  typeLabel: string;
  onEdit: (step: number) => void;
}

const ReviewStep = ({ typeLabel, onEdit }: ReviewStepProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const refreshCreatedAssessments = useRefreshCreatedAssessments();

  const editingId = useCreateAssessmentStore((state) => state.editingId);
  const type = useCreateAssessmentStore((state) => state.type);
  const overview = useCreateAssessmentStore((state) => state.overview);
  const questions = useCreateAssessmentStore((state) => state.questions);
  const access = useCreateAssessmentStore((state) => state.access);
  const participants = useCreateAssessmentStore((state) => state.participants);
  const published = useCreateAssessmentStore((state) => state.published);

  const [scheduling, setScheduling] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // The API's reason for the last failure, kept on the notice (a toast fades).
  const [failureReason, setFailureReason] = useState<string | null>(null);

  // A Publish that went part of the way: the assessment exists, but its
  // questions or participants didn't go through yet, or it isn't live yet.
  const pendingCopy = pendingPublishCopy(published);
  const isDone = isFullyPublished(published);
  // An Edit button only for a part not yet on the server.
  const canEdit = (step: number) => !isStepSaved(published, step);

  // Once published or scheduled the draft has done its job, so it's cleared
  // when this page is left. Clearing it when "Done" is pressed would flash the
  // first step for a moment, because this page is still showing until the next
  // one is ready.
  useEffect(
    () => () => {
      if (isDone) useCreateAssessmentStore.getState().reset();
    },
    [isDone],
  );

  const detail = (key: string) => (overview.details[key] ?? "").trim();

  const overviewRows: ReviewItem[][] = [
    [{ label: "Assessment Title", value: overview.title }],
    // A row of the type's own questions; any left blank (an optional
    // department) is left out rather than shown empty.
    ...(type ? getReviewRows(type) : []).map((row) =>
      row.map((field) => ({
        label: field.reviewLabel ?? field.label,
        value: detail(field.key),
      })),
    ),
    [{ label: "Description", value: overview.description }],
    [{ label: "Instruction", value: overview.instruction, strong: true }],
    [{ label: "Time Limit", value: `${overview.timeLimit} Minutes` }],
    [
      { label: "Expiry Date", value: formatDate(overview.expiryDate) },
      { label: "Expiry Time", value: formatTime(overview.expiryTime) },
    ],
    [
      {
        label: "Additional Information Requested",
        value: overview.requestInfo
          ? overview.infoFields
              .filter((field) => field.selected)
              .map((field) => field.label)
              .join(", ")
          : "",
      },
    ],
  ]
    .map((row) => row.filter((item) => item.value.trim() !== ""))
    .filter((row) => row.length > 0);

  const participantsText =
    participants.length === 0
      ? "No participants added"
      : `${participants.length} Participant${
          participants.length === 1 ? "" : "s"
        } added`;

  // The chosen type's id, which the API files the assessment under. The list is
  // usually already loaded by the first step; otherwise it is read now.
  const typeIdOf = async () => {
    const types = await queryClient.fetchQuery({
      queryKey: ASSESSMENT_TYPES_QUERY_KEY,
      queryFn: fetchAssessmentTypes,
      staleTime: 10 * 60 * 1000,
    });
    const id = types.find((option) => option.value === type)?.id;

    if (!id) {
      throw new Error(
        "This assessment type is no longer available. Please choose the type again.",
      );
    }

    return id;
  };

  // Publishes straight away, schedules it when given a premiere, or finishes a
  // Publish that failed part of the way.
  const submit = async (premiere: Premiere | null) => {
    setSubmitting(true);

    try {
      await publishAssessment({
        resolveTypeId: typeIdOf,
        premiere: premiere ?? undefined,
      });

      setFailureReason(null);
      setScheduling(false);
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : `We couldn't ${
              premiere ? "schedule" : "publish"
            } your assessment. Please try again.`;

      toast.error(message, { id: "assessment-publish" });
      // The notice already says what happened in our own words; the API's
      // reason is kept because it says what to fix.
      setFailureReason(isOwnPublishMessage(message) ? null : message);

      // Created before the failure (the premiere went with it): the premiere
      // dialog closes so the notice saying what's left can be seen.
      if (useCreateAssessmentStore.getState().published) setScheduling(false);
    } finally {
      // Whatever got as far as the server shows in their list.
      if (useCreateAssessmentStore.getState().published) {
        refreshCreatedAssessments();
      }
      setSubmitting(false);
    }
  };

  let publishLabel = "Publish Assessment";
  if (pendingCopy) publishLabel = submitting ? pendingCopy.retrying : pendingCopy.retry;
  else if (submitting && !scheduling) publishLabel = "Publishing...";

  return (
    <>
      <StepHeading title="Assessment Review" />

      <div className="mt-6 flex flex-col gap-6">
        <SummaryBox
          label="Assessment Type"
          value={typeLabel}
          action={
            canEdit(TYPE_STEP) && (
              <EditButton label="Change" onClick={() => onEdit(TYPE_STEP)} />
            )
          }
        />

        <section>
          <SectionBar
            title="Overview"
            action={
              canEdit(OVERVIEW_STEP) && (
                <EditButton
                  label="Edit"
                  onClick={() => onEdit(OVERVIEW_STEP)}
                />
              )
            }
          />

          <div className="mt-2">
            {overviewRows.map((items) => (
              <ReviewRow key={items[0].label} items={items} />
            ))}
          </div>
        </section>

        {/* Only a private assessment has a list of people to review; once it
            has been created, what it was created as decides. */}
        {(published?.accessibility ?? access) === "private" && (
          <SummaryBox
            label="Participants"
            value={participantsText}
            action={
              canEdit(PARTICIPANTS_STEP) && (
                <EditButton
                  label="Edit"
                  onClick={() => onEdit(PARTICIPANTS_STEP)}
                />
              )
            }
          />
        )}

        <section>
          <SectionBar
            title="Questions"
            action={
              canEdit(QUESTIONS_STEP) && (
                <EditButton
                  label="Edit"
                  onClick={() => onEdit(QUESTIONS_STEP)}
                />
              )
            }
          />

          <ul className="mt-2">
            {questions.map((question, index) => (
              <li
                key={question.id}
                className="border-b border-gray-lightest py-4"
              >
                <p className="whitespace-pre-line break-words text-sm font-medium leading-5 text-black">
                  {`Q${index + 1}. ${question.text} (${question.points}pts)`}
                </p>
                <p className="mt-3 text-xs leading-[18px] text-gray-darker">
                  {questionListLabel(question.type)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <div>
          {/* Right above the button that finishes it, where the creator is
              looking after pressing Publish. */}
          {pendingCopy && (
            <div className="mb-6">
              <UnfinishedPublishNotice
                copy={pendingCopy}
                reason={failureReason}
                announce
              />
            </div>
          )}

          <div className="flex flex-col gap-4">
            <Button
              className="w-full disabled:opacity-40"
              disabled={submitting}
              onClick={() => submit(null)}
            >
              {publishLabel}
            </Button>

            {/* Once it exists, when it goes live was already sent with it. */}
            {!published && (
              <Button
                variant="outline"
                className="w-full py-[11px]! disabled:opacity-40"
                disabled={submitting}
                onClick={() => setScheduling(true)}
              >
                Schedule Premiere
              </Button>
            )}
          </div>

          {/* Saving a draft has no design yet. */}
          {!published && (
            <button
              type="button"
              onClick={() => toast("Saving to draft is coming soon.")}
              className="mx-auto mt-7 block text-sm font-semibold text-blue underline underline-offset-2"
            >
              Save To Draft
            </button>
          )}
        </div>
      </div>

      {scheduling && !published && (
        <SchedulePremiereModal
          expiryDate={overview.expiryDate}
          expiryTime={overview.expiryTime}
          onSave={(premiere) => submit(premiere)}
          onClose={() => setScheduling(false)}
        />
      )}

      {isDone && published && (
        <PublishSuccessModal
          link={
            published.accessibility === "public"
              ? assessmentLink(published.assessmentId)
              : null
          }
          premiere={published.premiere}
          // An edited assessment goes back to its own page.
          onDone={() =>
            router.push(
              editingId ? assessmentPath(editingId) : ASSESSMENT_PORTAL_PATH,
            )
          }
        />
      )}
    </>
  );
};

export default ReviewStep;
