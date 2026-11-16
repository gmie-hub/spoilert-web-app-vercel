import { ClockIcon } from "@spt/screens/main/assessmentPortal/icons";

import { formatClock } from "./format";

interface TimeCardProps {
  /** Seconds left; null when the end time isn't known. */
  remaining: number | null;
  /** 0-based index of the question on screen. */
  index: number;
  total: number;
}

// The clock, where the learner is, and a bar that fills as they get through the
// questions.
const TimeCard = ({ remaining, index, total }: TimeCardProps) => (
  <div className="mt-5 rounded-xl bg-[#EAF1F4] p-4">
    <div className="flex items-center justify-between gap-3">
      <span className="flex min-w-0 items-center gap-2 text-sm text-gray sm:text-base">
        <ClockIcon size={22} className="shrink-0 text-yellow" />
        Time remaining
      </span>

      <span
        role="timer"
        className="shrink-0 text-xl font-semibold tabular-nums text-yellow sm:text-2xl"
      >
        {remaining === null ? "--:--" : formatClock(remaining)}
      </span>
    </div>

    <p className="mt-2 text-sm text-gray sm:text-base">
      Question {index + 1} of {total}
    </p>

    <div
      role="progressbar"
      aria-label="Progress through the questions"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={index + 1}
      className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#D3DDE3]"
    >
      <div
        className="h-full rounded-full bg-blue transition-[width] duration-300"
        style={{ width: `${((index + 1) / total) * 100}%` }}
      />
    </div>
  </div>
);

export default TimeCard;
