import { Fragment } from "react";

import { ClockIcon } from "@spt/screens/main/assessmentPortal/icons";

import { formatDayAndTime, splitCountdown } from "./format";

interface ScheduledNoticeProps {
  /** ISO. When it opens. */
  premiereAt: string;
  /** Seconds until then; the page counts them so it can open the assessment at zero. */
  secondsLeft: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

const plural = (count: number, unit: string) =>
  `${count} ${unit}${count === 1 ? "" : "s"}`;

// Tells the learner when a scheduled assessment opens, with a countdown to it.
// On a phone the countdown drops under the date and its boxes share the width.
const ScheduledNotice = ({ premiereAt, secondsLeft }: ScheduledNoticeProps) => {
  const { day, time } = formatDayAndTime(premiereAt);
  const { days, hours, minutes, seconds } = splitCountdown(secondsLeft);

  const units = [
    { label: "Days", value: days },
    { label: "Hrs", value: hours },
    { label: "Mins", value: minutes },
    { label: "Secs", value: seconds },
  ];

  return (
    <section
      aria-label="Scheduled assessment"
      className="rounded-xl border border-gray-lightest bg-gray-faint p-3 sm:p-4"
    >
      <p className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-blue-lighter bg-blue-lightest px-2.5 text-sm font-medium text-blue">
        <ClockIcon size={16} className="shrink-0" />
        Scheduled Assessment
      </p>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-sm leading-5 text-gray-darker">
            This assessment will be available on:
          </p>
          <p className="mt-1 text-base font-semibold leading-6 text-black">
            {day}
            <span aria-hidden="true" className="mx-1.5">
              |
            </span>
            <span className="sr-only"> at </span>
            {time}
          </p>
        </div>

        {/* Read out to the minute, not every second. */}
        <div
          role="timer"
          aria-label={`Opens in ${plural(days, "day")}, ${plural(hours, "hour")} and ${plural(minutes, "minute")}`}
          className="flex shrink-0 items-center gap-1.5"
        >
          {units.map(({ label, value }, index) => (
            <Fragment key={label}>
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className="text-sm font-semibold text-yellow"
                >
                  :
                </span>
              )}
              <span
                aria-hidden="true"
                className="flex h-[50px] min-w-0 flex-1 flex-col items-center justify-center rounded-lg border border-gray-lightest bg-white sm:w-[60px] sm:flex-none"
              >
                <span className="text-base font-semibold leading-5 tabular-nums text-yellow">
                  {pad(value)}
                </span>
                <span className="mt-0.5 text-[10px] font-medium uppercase leading-3 tracking-[0.02em] text-gray-dark">
                  {label}
                </span>
              </span>
            </Fragment>
          ))}
        </div>
      </div>

      <p className="mt-3 text-sm leading-5 text-gray-darker">
        You&apos;ll be able to start the assessment once it premieres.
      </p>
    </section>
  );
};

export default ScheduledNotice;
