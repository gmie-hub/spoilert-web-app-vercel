import { ClockIcon } from "@spt/screens/main/assessmentPortal/icons";

import { formatDayAndTime } from "./format";

interface ExpiredNoticeProps {
  /** ISO. When it stopped taking answers. */
  expiredAt: string;
  /** The learner still has an attempt running, which they can finish. */
  canFinish?: boolean;
}

// Tells the learner the assessment has expired, and when. Laid out like the
// scheduled notice, so the two read as one family, with the label in red.
const ExpiredNotice = ({ expiredAt, canFinish = false }: ExpiredNoticeProps) => {
  const { day, time } = formatDayAndTime(expiredAt);

  return (
    <section
      aria-label="Expired assessment"
      className="rounded-xl border border-gray-lightest bg-gray-faint p-3 sm:p-4"
    >
      <p className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-red/20 bg-red/10 px-2.5 text-sm font-medium text-red">
        <ClockIcon size={16} className="shrink-0" />
        Expired Assessment
      </p>

      <p className="mt-3 text-sm leading-5 text-gray-darker">
        This assessment expired on:
      </p>
      <p className="mt-1 text-base font-semibold leading-6 text-black">
        {day}
        <span aria-hidden="true" className="mx-1.5">
          |
        </span>
        <span className="sr-only"> at </span>
        {time}
      </p>

      <p className="mt-3 text-sm leading-5 text-gray-darker">
        {canFinish
          ? "No new attempts can be started, but you can still finish the one you've started."
          : "It can no longer be taken."}
      </p>
    </section>
  );
};

export default ExpiredNotice;
