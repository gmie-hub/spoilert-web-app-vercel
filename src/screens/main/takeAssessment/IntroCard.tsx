import type { ReactNode } from "react";

import {
  CalendarIcon,
  ClipboardIcon,
  ClockIcon,
  type IconComponent,
  InfoIcon,
  RetryIcon,
} from "@spt/screens/main/assessmentPortal/icons";
import { getOverviewFields } from "@spt/screens/main/assessmentPortal/overviewFields";
import Creator from "@spt/screens/main/home/assessments/Creator";
import { formatExpiry } from "@spt/screens/main/home/assessments/format";

import AssessmentHeading from "./AssessmentHeading";
import { formatNumericDate } from "./format";

import type { AssessmentOverview } from "./types";

const Chip = ({
  icon: Icon,
  children,
}: {
  icon: IconComponent;
  children: ReactNode;
}) => (
  <li className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gray-faint px-3 text-xs text-gray-darkest">
    <Icon size={16} className="shrink-0" />
    {children}
  </li>
);

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

// What the tutor was asked for this type of assessment (faculty, level,
// semester…), in the order they were asked, as one line. Any other answers
// follow, so none goes missing when the type isn't the one they were given
// for. The organisation is left out because it already sits under the title,
// and a value is shown once.
const detailLine = ({ type, details, organization }: AssessmentOverview) => {
  const typeKeys = getOverviewFields(type).map((field) => field.key);
  const otherKeys = Object.keys(details).filter((key) => !typeKeys.includes(key));
  const shown = new Set([(organization ?? "").trim().toLowerCase()]);

  return [...typeKeys, ...otherKeys]
    .map((key) => (details[key] ?? "").trim())
    .filter((value) => {
      const seen = value.toLowerCase();
      if (value === "" || shown.has(seen)) return false;

      shown.add(seen);
      return true;
    })
    .join(" • ");
};

interface IntroCardProps {
  overview: AssessmentOverview;
  /** Shown above the details, e.g. when a scheduled assessment opens. */
  notice?: ReactNode;
  /**
   * Past its expiry. The notice says when, so the expiry line under the
   * chips isn't repeated.
   */
  expired?: boolean;
  /** The buttons under the card; they depend on whether the learner is signed in. */
  actions: ReactNode;
}

// The assessment's own page: what it covers, how long it is, and the tutor's
// instructions, with the way to start it underneath. One column that stops at
// the design's width and lets the chips wrap on a phone.
const IntroCard = ({
  overview,
  notice,
  expired = false,
  actions,
}: IntroCardProps) => {
  const line = detailLine(overview);
  const description = overview.description.trim();
  const instruction = overview.instruction.trim();

  return (
    <div className="mx-auto w-full max-w-[717px] rounded-2xl bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-10">
      <AssessmentHeading
        title={overview.title}
        organization={overview.organization}
      />

      {notice && <div className="mt-6">{notice}</div>}

      <section className="mt-5">
        <h2 className="text-base font-semibold text-black">
          Assessment Details
        </h2>

        {line && (
          <p className="mt-2 break-words text-sm leading-5 text-gray-darker">
            {line}
          </p>
        )}

        <ul className="mt-3 flex flex-wrap gap-2">
          <Chip icon={ClipboardIcon}>
            {plural(overview.questionCount, "Question", "Questions")}
          </Chip>
          <Chip icon={ClockIcon}>
            {plural(overview.timeLimitMinutes, "Min", "Mins")}
          </Chip>
          {overview.publishedAt && (
            <Chip icon={CalendarIcon}>
              {formatNumericDate(overview.publishedAt)}
            </Chip>
          )}
          {overview.multipleChoiceCount > 0 && (
            <Chip icon={ClipboardIcon}>
              {overview.multipleChoiceCount} Multiple choice
            </Chip>
          )}
          {overview.fillInTheBlankCount > 0 && (
            <Chip icon={ClipboardIcon}>
              {overview.fillInTheBlankCount} Fill in the blank
            </Chip>
          )}
          {overview.trueFalseCount > 0 && (
            <Chip icon={ClipboardIcon}>
              {overview.trueFalseCount} True or false
            </Chip>
          )}
          {overview.attemptsAllowed !== null && (
            <Chip icon={RetryIcon}>
              {plural(overview.attemptsAllowed, "Attempt", "Attempts")} allowed
            </Chip>
          )}
        </ul>

        {overview.expiresAt && !expired && (
          <p className="mt-2 text-sm leading-5 text-red">
            {formatExpiry(overview.expiresAt)}
          </p>
        )}

        {overview.creator && (
          <div className="mt-2 flex min-w-0 items-center gap-1.5">
            <Creator creator={overview.creator} />
          </div>
        )}
      </section>

      {description && (
        <section className="mt-6">
          <h2 className="text-base font-semibold text-black">Description</h2>
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-gray sm:text-base">
            {description}
          </p>
        </section>
      )}

      {instruction && (
        <section className="mt-5 rounded-xl bg-blue-lightest p-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-blue">
            <InfoIcon size={16} className="shrink-0" />
            Important Instructions
          </h2>
          <p className="mt-2 whitespace-pre-line break-words text-xs leading-5 text-gray">
            {instruction}
          </p>
        </section>
      )}

      <div className="mt-8 flex flex-col gap-4">{actions}</div>
    </div>
  );
};

export default IntroCard;
