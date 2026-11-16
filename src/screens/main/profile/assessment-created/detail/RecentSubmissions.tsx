import { ChevronRightIcon } from "@spt/screens/main/assessmentPortal/icons";

import { formatSubmittedTime } from "../format";

import SectionCard from "./SectionCard";

import type { AssessmentSubmission } from "../types";

interface RecentSubmissionsProps {
  submissions: AssessmentSubmission[];
  onSeeAll: () => void;
}

const RecentSubmissions = ({
  submissions,
  onSeeAll,
}: RecentSubmissionsProps) => (
  <SectionCard
    title={`Recent Submissions (${submissions.length})`}
    className="h-full"
    action={
      <button
        type="button"
        onClick={onSeeAll}
        className="flex shrink-0 items-center gap-1 text-sm font-medium text-yellow transition-opacity hover:opacity-80"
      >
        See All
        <ChevronRightIcon size={16} />
      </button>
    }
  >
    {submissions.length === 0 ? (
      <p className="rounded-xl bg-gray-faint px-3 py-6 text-center text-sm text-gray">
        No one has submitted this assessment yet.
      </p>
    ) : (
      <ol className="flex flex-col gap-3">
        {submissions.map((submission, index) => (
          <li
            key={submission.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-gray-lightest bg-gray-faint px-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-base font-medium leading-6 text-black">
                {index + 1}. {submission.name}
              </p>
              <p className="text-sm leading-5 text-gray">
                Submitted at {formatSubmittedTime(submission.submittedAt)}
              </p>
            </div>

            <span className="shrink-0 rounded-md bg-blue-lightest px-2 py-0.5 text-xs font-medium text-blue">
              {submission.score}/{submission.outOf}
            </span>
          </li>
        ))}
      </ol>
    )}
  </SectionCard>
);

export default RecentSubmissions;
