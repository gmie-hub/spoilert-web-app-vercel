"use client";

import Image from "next/image";

import QuestionIcon from "@spt/assets/icons/question-chat-svgrepo-com 1.svg";
import Button from "@spt/components/button";
import { CheckIcon, ClockIcon } from "@spt/screens/main/assessmentPortal/icons";
import PortalModal from "@spt/screens/main/assessmentPortal/PortalModal";

interface SubmitModalProps {
  answered: number;
  total: number;
  isSubmitting: boolean;
  /**
   * The clock ran out: the answers are handed in by themselves, so there is no
   * going back to them, and the dialog can't be closed.
   */
  timeUp?: boolean;
  onSubmit: () => void;
  onClose: () => void;
}

const SUBMIT_COPY =
  "You are about to submit your assessment. Once submitted, you cannot modify your answers or return to the platform.";

// The last check before handing in. It says how many questions have an answer,
// and can't be dismissed while the submission is on its way. When the time is
// up it says so instead, and only offers to try again if handing in failed.
const SubmitModal = ({
  answered,
  total,
  isSubmitting,
  timeUp = false,
  onSubmit,
  onClose,
}: SubmitModalProps) => {
  const title = timeUp ? "Time's Up!" : "Submit Assessment?";
  let description = SUBMIT_COPY;
  if (timeUp) {
    description = isSubmitting
      ? "Your time has run out, so your answers are being submitted as they are."
      : "Your time has run out. Submit your answers to see your result.";
  }

  return (
    <PortalModal
      title={title}
      hideHeader
      onClose={() => {
        if (!isSubmitting && !timeUp) onClose();
      }}
    >
      <div className="flex flex-col items-center text-center">
        {timeUp ? (
          <span
            aria-hidden="true"
            className="flex h-20 w-20 items-center justify-center rounded-full bg-yellow-lighter text-yellow sm:h-24 sm:w-24"
          >
            <ClockIcon size={44} />
          </span>
        ) : (
          <Image
            src={QuestionIcon}
            alt=""
            width={96}
            height={96}
            className="h-20 w-20 sm:h-24 sm:w-24"
          />
        )}

        <p className="mt-4 text-xl font-semibold text-black sm:text-2xl">
          {title}
        </p>

        <p
          aria-live="polite"
          className="mt-2 text-sm leading-6 text-gray sm:text-base"
        >
          {description}
        </p>

        <p className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-green/30 bg-green-light px-4 py-3 text-sm font-medium text-green sm:text-base">
          <CheckIcon size={18} className="shrink-0" />
          {answered} of {total} questions answered
        </p>

        <Button
          variant="darkBlue"
          className="mt-5 w-full disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          onClick={onSubmit}
        >
          {isSubmitting ? "Submitting..." : "Submit Assessment"}
        </Button>

        {!timeUp && (
          <Button
            variant="outline"
            className="mt-3 w-full disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Go Back
          </Button>
        )}
      </div>
    </PortalModal>
  );
};

export default SubmitModal;
