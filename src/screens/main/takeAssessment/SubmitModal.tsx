"use client";

import Image from "next/image";

import QuestionIcon from "@spt/assets/icons/question-chat-svgrepo-com 1.svg";
import Button from "@spt/components/button";
import { CheckIcon } from "@spt/screens/main/assessmentPortal/icons";
import PortalModal from "@spt/screens/main/assessmentPortal/PortalModal";

interface SubmitModalProps {
  answered: number;
  total: number;
  isSubmitting: boolean;
  onSubmit: () => void;
  onClose: () => void;
}

// The last check before handing in. It says how many questions have an answer,
// and can't be dismissed while the submission is on its way.
const SubmitModal = ({
  answered,
  total,
  isSubmitting,
  onSubmit,
  onClose,
}: SubmitModalProps) => (
  <PortalModal
    title="Submit Assessment?"
    hideHeader
    onClose={() => {
      if (!isSubmitting) onClose();
    }}
  >
    <div className="flex flex-col items-center text-center">
      <Image
        src={QuestionIcon}
        alt=""
        width={96}
        height={96}
        className="h-20 w-20 sm:h-24 sm:w-24"
      />

      <p className="mt-4 text-xl font-semibold text-black sm:text-2xl">
        Submit Assessment?
      </p>

      <p className="mt-2 text-sm leading-6 text-gray sm:text-base">
        You are about to submit your assessment. Once submitted, you cannot
        modify your answers or return to the platform.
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

      <Button
        variant="outline"
        className="mt-3 w-full disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isSubmitting}
        onClick={onClose}
      >
        Go Back
      </Button>
    </div>
  </PortalModal>
);

export default SubmitModal;
