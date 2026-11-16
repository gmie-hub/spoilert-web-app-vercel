"use client";

import Link from "next/link";

import { UsersIcon } from "@spt/screens/main/assessmentPortal/icons";

import Creator from "./Creator";
import { formatExpiry } from "./format";
import { assessmentIntroPath } from "./paths";

import type { PublicAssessment } from "./types";

// Every card is the same size: the title always keeps room for two lines, and
// the expiry and tutor rows keep theirs when there is nothing to put in them.
const PublicAssessmentCard = ({
  assessment,
}: {
  assessment: PublicAssessment;
}) => {
  const taken = assessment.attempt === "taken";

  return (
    <article className="flex h-full flex-col rounded-xl border border-gray-lightest bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <h3 className="line-clamp-2 min-h-12 text-base font-semibold leading-6 text-black">
        {assessment.title}
      </h3>

      <p className="mt-1 text-sm leading-5 text-gray">
        {assessment.questionCount} Questions · {assessment.timeLimitMinutes}{" "}
        mins
      </p>

      <p className="mt-2 h-[18px] text-xs leading-[18px] text-red">
        {assessment.expiresAt ? formatExpiry(assessment.expiresAt) : ""}
      </p>

      <div className="mt-2 flex h-6 min-w-0 items-center gap-1.5">
        <Creator creator={assessment.creator} />
      </div>

      {/* The three items share the row on a card of the usual width. On a
          narrow one (a phone) the Start button drops to a line of its own, kept
          at the right, rather than squeezing the others. */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-2 border-t border-gray-lightest pt-3">
        <span className="inline-flex h-6 shrink-0 items-center rounded-md border border-gray-lightest bg-[#F8F8F8] px-2 text-xs text-gray-darkest">
          {taken ? "Taken" : "Not Taken"}
        </span>

        <span className="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-xs text-gray-darker">
          <UsersIcon size={16} className="shrink-0" />
          {assessment.participantCount} participants
        </span>

        {/* Someone who has already sat it has nothing to start, but the space
            stays so the row doesn't shift. */}
        <span className="ml-auto flex h-8 w-[95px] shrink-0 items-center justify-end">
          {!taken && (
            <Link
              href={assessmentIntroPath(assessment.id)}
              className="flex h-8 w-[95px] items-center justify-center rounded-lg bg-blue text-sm font-semibold text-white transition-colors hover:bg-blue/90"
            >
              Start
            </Link>
          )}
        </span>
      </div>
    </article>
  );
};

export default PublicAssessmentCard;
