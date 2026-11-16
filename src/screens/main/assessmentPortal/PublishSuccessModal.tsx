"use client";

import { useState } from "react";

import Image from "next/image";
import toast from "react-hot-toast";

import ModalGIF from "@spt/assets/images/modal.gif";
import Button from "@spt/components/button";

import { formatLongDate, formatTimeInSentence } from "./formatters";
import { CopyIcon } from "./icons";
import PortalModal from "./PortalModal";

import type { Premiere } from "./publishAssessment";

interface PublishSuccessModalProps {
  /** The link to a public assessment. A private one has none, so no link shows. */
  link: string | null;
  /** Set when the assessment was scheduled rather than published straight away. */
  premiere?: Premiere | null;
  onDone: () => void;
}

const PublishSuccessModal = ({
  link,
  premiere = null,
  onDone,
}: PublishSuccessModalProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!link) return;

    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // The clipboard is unavailable on pages that aren't served securely.
      toast.error("We couldn't copy the link. Please copy it by hand.", {
        id: "assessment-link",
      });
    }
  };

  const title = `Your Assessment Has Been ${
    premiere ? "Scheduled" : "Published"
  } Successfully`;

  return (
    <PortalModal title={title} hideHeader onClose={onDone}>
      <div className="flex flex-col items-center text-center">
        <Image src={ModalGIF} alt="" width={200} height={200} />

        <p className="mt-4 text-2xl font-medium leading-9 text-black">
          {title} 🎉
        </p>

        {premiere ? (
          <p className="mt-2 text-base leading-6 text-gray">
            Your Spoylz has been scheduled to go live on{" "}
            <strong className="font-semibold text-black">
              {`${formatLongDate(premiere.date)} at ${formatTimeInSentence(
                premiere.time,
              )}.`}
            </strong>{" "}
            It will be available for participants to access on the scheduled
            date and time.
          </p>
        ) : (
          <p className="mt-2 text-base leading-6 text-gray">
            Your assessment is now live and ready for participants to access.
          </p>
        )}

        {link && (
          <div className="mt-4 w-full text-left">
            <p className="text-base font-medium leading-6 text-black">
              Assessment Link
            </p>

            <div className="mt-2 flex h-14 items-center justify-between gap-3 rounded-xl border border-gray-lightest bg-white px-4">
              <span className="min-w-0 truncate text-sm text-gray-darker">
                {link}
              </span>

              <button
                type="button"
                onClick={handleCopy}
                className="flex h-10 shrink-0 items-center gap-2 rounded-lg bg-yellow px-6 text-sm font-semibold text-white transition-colors hover:bg-yellow/90"
              >
                <CopyIcon size={20} />
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        )}

        <Button className="mt-10 w-full" onClick={onDone}>
          Done
        </Button>
      </div>
    </PortalModal>
  );
};

export default PublishSuccessModal;
