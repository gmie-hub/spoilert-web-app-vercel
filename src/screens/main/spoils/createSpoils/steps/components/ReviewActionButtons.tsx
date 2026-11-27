import { FC } from "react";

import Button from "@spt/components/button";

interface ReviewActionButtonsProps {
  onPublish: () => void;
  onSchedulePremiere: () => void;
  onSaveToDraft: () => void;
  isSavingDraft?: boolean;
  isPublishing?: boolean;
  isScheduling?: boolean;
  /** 0–100 while the busy action's files are uploading, otherwise null. */
  uploadPercent?: number | null;
}

const ReviewActionButtons: FC<ReviewActionButtonsProps> = ({
  onPublish,
  onSchedulePremiere,
  onSaveToDraft,
  isSavingDraft = false,
  isPublishing = false,
  isScheduling = false,
  uploadPercent = null,
}) => {
  const busyLabel =
    uploadPercent === null ? "Loading..." : `Uploading ${uploadPercent}%`;

  return (
    <div className="flex flex-col gap-4 pt-4">
      <Button onClick={onPublish} disabled={isPublishing} aria-busy={isPublishing}>
        <span className="tabular-nums">
          {isPublishing ? busyLabel : "Publish Spoylz"}
        </span>
      </Button>

      <Button
        variant="outline"
        onClick={onSchedulePremiere}
        disabled={isScheduling}
        aria-busy={isScheduling}
      >
        <span className="tabular-nums">
          {isScheduling ? busyLabel : "Schedule Premiere"}
        </span>
      </Button>

      <button
        onClick={onSaveToDraft}
        disabled={isSavingDraft}
        aria-busy={isSavingDraft}
        className={`w-full py-2 font-semibold text-blue underline underline-offset-4 tabular-nums ${
          isSavingDraft ? "opacity-60 pointer-events-none" : ""
        }`}
      >
        {isSavingDraft ? busyLabel : "Save To Draft"}
      </button>
    </div>
  );
};

export default ReviewActionButtons;
