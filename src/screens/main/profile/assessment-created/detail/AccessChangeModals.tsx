"use client";

import Image from "next/image";

import ModalGIF from "@spt/assets/images/modal.gif";
import Button from "@spt/components/button";
import type { AssessmentAccess } from "@spt/screens/main/assessmentPortal/content";
import PortalModal from "@spt/screens/main/assessmentPortal/PortalModal";


const COPY: Record<
  AssessmentAccess,
  { question: string; consequence: string; confirm: string; done: string }
> = {
  public: {
    question: "Change Access to Public?",
    consequence:
      "Anyone with the assessment link will be able to access this assessment.",
    confirm: "Yes, Change to Public",
    done: "Assessment Has Been Successfully Changed to Public",
  },
  private: {
    question: "Change Access to Private?",
    consequence:
      "Only participants added by the tutor will be able to access this assessment.",
    confirm: "Yes, Change to Private",
    done: "Assessment Has Been Successfully Changed to Private",
  },
};

// A speech bubble with a question mark, drawn in the brand colour.
const QuestionBubble = () => (
  <svg
    width="96"
    height="94"
    viewBox="0 0 96 94"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M18 4h60a14 14 0 0 1 14 14v38a14 14 0 0 1-14 14H58L48 88 38 70H18A14 14 0 0 1 4 56V18A14 14 0 0 1 18 4Z"
      stroke="#013B4D"
      strokeWidth="8"
      strokeLinejoin="round"
    />
    <path
      d="M38.5 29c0-5.5 4-9 9.5-9s9.5 3.5 9.5 8.5c0 7-9.5 7.5-9.5 14"
      stroke="#013B4D"
      strokeWidth="7"
      strokeLinecap="round"
    />
    <circle cx="48" cy="55.5" r="4.5" fill="#013B4D" />
  </svg>
);

interface ChangeAccessModalProps {
  /** What the assessment would become. */
  access: AssessmentAccess;
  isLoading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const ChangeAccessModal = ({
  access,
  isLoading,
  onConfirm,
  onClose,
}: ChangeAccessModalProps) => (
  <PortalModal
    title={COPY[access].question}
    hideHeader
    showCloseButton
    onClose={onClose}
  >
    <div className="flex flex-col items-center pt-8 text-center sm:pt-[50px]">
      <QuestionBubble />

      <p className="mt-6 text-2xl font-semibold leading-8 text-black">
        {COPY[access].question}
      </p>
      <p className="mt-2 text-base leading-6 text-gray">
        {COPY[access].consequence}
      </p>

      <div className="mt-6 flex w-full flex-col gap-4">
        <Button
          className="w-full disabled:opacity-40"
          disabled={isLoading}
          onClick={onConfirm}
        >
          {isLoading ? "Changing..." : COPY[access].confirm}
        </Button>

        <Button
          variant="outline"
          className="w-full py-[11px]! disabled:opacity-40"
          disabled={isLoading}
          onClick={onClose}
        >
          Cancel
        </Button>
      </div>
    </div>
  </PortalModal>
);

export const AccessChangedModal = ({
  access,
  onDone,
}: {
  access: AssessmentAccess;
  onDone: () => void;
}) => (
  <PortalModal title={COPY[access].done} hideHeader onClose={onDone}>
    <div className="flex flex-col items-center text-center">
      <Image src={ModalGIF} alt="" width={200} height={200} />

      <p className="mt-4 text-2xl font-medium leading-9 text-black">
        {COPY[access].done} 🎉
      </p>

      <Button className="mt-10 w-full" onClick={onDone}>
        Okay
      </Button>
    </div>
  </PortalModal>
);
