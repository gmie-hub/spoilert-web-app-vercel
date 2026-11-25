"use client";

import { type FC } from "react";

import { FiRotateCcw, FiSend, FiTrash2 } from "react-icons/fi";
import { RiRocket2Line } from "react-icons/ri";

import Modal from "@spt/components/modal";

import type { MySpoilAction } from "../../types";
import type { IconType } from "react-icons";

interface ActionCopy {
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  Icon: IconType;
  iconClassName: string;
  isDestructive: boolean;
}

const ACTION_COPY: Record<MySpoilAction, ActionCopy> = {
  publish: {
    title: "Publish Spoylz?",
    description:
      "Your Spoylz will be sent for review and goes live once it is approved.",
    confirmLabel: "Yes, Publish",
    pendingLabel: "Publishing...",
    Icon: FiSend,
    iconClassName: "text-[46px]",
    isDestructive: false,
  },
  republish: {
    title: "Republish Spoylz?",
    description:
      "Learners will regain access to this Spoylz. Are you sure you want to republish?",
    confirmLabel: "Yes, Republish",
    pendingLabel: "Republishing...",
    Icon: RiRocket2Line,
    iconClassName: "text-[58px]",
    isDestructive: false,
  },
  withdraw: {
    title: "Withdraw from Review?",
    description:
      "This Spoylz will stop waiting for review and become a draft again, so you can edit it and publish it later.",
    confirmLabel: "Yes, Withdraw",
    pendingLabel: "Withdrawing...",
    Icon: FiRotateCcw,
    iconClassName: "text-[46px]",
    isDestructive: false,
  },
  unpublish: {
    title: "Unpublish Spoylz?",
    description:
      "Learners will no longer be able to find or enrol in this Spoylz.",
    confirmLabel: "Yes, Unpublish",
    pendingLabel: "Unpublishing...",
    Icon: FiTrash2,
    iconClassName: "text-[46px]",
    isDestructive: true,
  },
};

interface SpoilActionModalProps {
  /** The action to confirm; null keeps the modal closed. */
  action: MySpoilAction | null;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

/** Confirms publishing, republishing, withdrawing or unpublishing a spoil. */
const SpoilActionModal: FC<SpoilActionModalProps> = ({
  action,
  onClose,
  onConfirm,
  isLoading = false,
}) => {
  if (!action) return null;

  const { title, description, confirmLabel, pendingLabel, Icon, iconClassName, isDestructive } =
    ACTION_COPY[action];

  return (
    <Modal open onClose={onClose} size="md">
      <div className="flex flex-col items-center text-center">
        <div
          className={`flex h-24 w-24 items-center justify-center rounded-full ${
            isDestructive ? "bg-[#FFF1F3] text-[#F04438]" : "bg-[#EEF7FB] text-[#0B5368]"
          }`}
        >
          <Icon className={iconClassName} />
        </div>

        <h2 className="mt-6 text-[22px] font-medium text-[#20262D]">{title}</h2>

        <p className="mt-4 max-w-[440px] text-base leading-7 text-[#667085]">
          {description}
        </p>

        <div className="mt-8 flex w-full flex-col gap-4">
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-[14px] px-6 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-70 ${
              isDestructive
                ? "bg-[#F04438] hover:bg-[#D92D20]"
                : "bg-[#0B5368] hover:bg-[#09485A]"
            }`}
          >
            {isLoading ? pendingLabel : confirmLabel}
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

export default SpoilActionModal;
