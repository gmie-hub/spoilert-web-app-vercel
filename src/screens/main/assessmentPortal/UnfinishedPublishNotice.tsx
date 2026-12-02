import type { ReactNode } from "react";

import { InfoIcon } from "./icons";

import type { PendingCopy } from "./publishProgress";

interface UnfinishedPublishNoticeProps {
  /** What's left, from `pendingPublishCopy`. */
  copy: PendingCopy;
  /** The API's own reason for the last failure, when it gave one. */
  reason?: string | null;
  /**
   * The assessment's title, away from its Review step (the portal page), where
   * the notice has to say which assessment it means.
   */
  title?: string;
  /** Read out as soon as it appears: right after a failed try. */
  announce?: boolean;
  children?: ReactNode;
}

// Says that a Publish went part of the way: the assessment exists, but its
// questions or participants didn't go through, or it isn't live yet. Stays
// until it's finished, unlike a toast, because no one can take it until then.
const UnfinishedPublishNotice = ({
  copy,
  reason = null,
  title,
  announce = false,
  children,
}: UnfinishedPublishNoticeProps) => {
  const name = title?.trim();

  return (
    <div
      role={announce ? "alert" : "status"}
      className="rounded-xl border border-yellow-light bg-yellow-lighter p-4"
    >
      <p className="flex items-start gap-2 break-words text-base font-semibold leading-6 text-black">
        <InfoIcon size={20} className="mt-0.5 shrink-0 text-yellow" />
        {name ? `“${name}” isn't finished` : copy.heading}
      </p>

      <div className="mt-2 flex flex-col gap-2 pl-7 text-sm leading-5 text-gray-darker">
        {name && <p>{copy.heading}.</p>}
        <p>{copy.body}</p>

        {reason && (
          <p className="break-words">
            <span className="font-semibold text-black">What went wrong: </span>
            {reason}
          </p>
        )}

        {!name && <p>{copy.saved}</p>}
      </div>

      {children && <div className="mt-4 pl-7">{children}</div>}
    </div>
  );
};

export default UnfinishedPublishNotice;
