import { CalendarIcon } from "@spt/screens/main/assessmentPortal/icons";
import Creator from "@spt/screens/main/home/assessments/Creator";
import { formatCardDate } from "@spt/screens/main/profile/assessment-created/format";

import type { MyAssessment } from "./types";

// Every card is the same size: the title always keeps room for two lines, and
// the score and tutor rows keep theirs when there is nothing to put in them.
// A missing value reads "-", never a made-up one.
const CompletedAssessmentCard = ({
  assessment,
}: {
  assessment: MyAssessment;
}) => (
  <article className="flex h-full flex-col rounded-xl border border-gray-lightest bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
    <h3 className="line-clamp-2 min-h-12 text-base font-semibold leading-6 text-black">
      {assessment.title}
    </h3>

    <p className="mt-1 h-5 text-sm leading-5 text-gray">
      Score: {assessment.scorePercent === null ? "-" : `${assessment.scorePercent}%`}
    </p>

    <div className="mt-2 flex h-6 min-w-0 items-center gap-1.5">
      <Creator creator={assessment.creator} />
    </div>

    {/* On a narrow card (a phone) the date drops under the badge instead of
        being cut short. */}
    <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-2 border-t border-gray-lightest pt-3">
      <span className="inline-flex h-6 shrink-0 items-center rounded-md border border-green/30 bg-green-light px-2 text-xs text-green">
        Completed
      </span>

      <span className="flex min-w-0 items-center gap-1.5 text-xs text-gray-darker">
        <CalendarIcon size={16} className="shrink-0" />
        <span>
          Submitted{" "}
          {assessment.submittedAt ? formatCardDate(assessment.submittedAt) : "-"}
        </span>
      </span>
    </div>
  </article>
);

export default CompletedAssessmentCard;
