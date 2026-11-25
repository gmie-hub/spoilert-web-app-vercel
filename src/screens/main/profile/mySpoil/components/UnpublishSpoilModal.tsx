"use client";

import { type FC } from "react";

import { FiTrash2 } from "react-icons/fi";

import Modal from "@spt/components/modal";

interface UnpublishSpoilModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

const UnpublishSpoilModal: FC<UnpublishSpoilModalProps> = ({
  open,
  onClose,
  onConfirm,
  isLoading = false,
}) => {
  return (
    <Modal open={open} onClose={onClose} size="md">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#FFF1F3] text-[#F04438]">
          <FiTrash2 className="text-[46px]" />
        </div>

        <h2 className="mt-6 text-[22px] font-medium text-[#20262D]">
          Unpublish Spoylz?
        </h2>

        <p className="mt-4 max-w-[440px] text-base leading-7 text-[#667085]">
          Learners will no longer be able to find or enrol in this Spoylz. You
          can republish it any time from the Unpublished tab.
        </p>

        <div className="mt-8 flex w-full flex-col gap-4">
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-[14px] bg-[#F04438] px-6 text-base font-semibold text-white transition hover:bg-[#D92D20] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? "Unpublishing..." : "Yes, Unpublish"}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-[14px] border border-[#E4E7EC] bg-white px-6 text-base font-semibold text-[#0B5368] transition hover:bg-[#F8FBFD] disabled:cursor-not-allowed disabled:opacity-70"
          >
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default UnpublishSpoilModal;
