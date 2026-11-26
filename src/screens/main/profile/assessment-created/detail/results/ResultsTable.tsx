import { formatPercent, formatTakenAt } from "../../format";
import ParticipantStatusPill from "../ParticipantStatusPill";

import { percentageOf } from "./resultsFilters";

import type { AssessmentResult } from "../../types";

// One grid for the header and every row, so the columns line up. The table
// scrolls sideways on a screen too narrow for it. The job assessments show the
// role each person gave; the others show the score as a percentage instead.
const JOB_COLUMNS =
  "grid min-w-[980px] grid-cols-[64fr_195fr_218fr_190fr_117fr_207fr_131fr_118fr] items-center";
const SCORE_COLUMNS =
  "grid min-w-[980px] grid-cols-[64fr_195fr_240fr_117fr_150fr_207fr_131fr_118fr] items-center";

interface ResultsTableProps {
  results: AssessmentResult[];
  /** The number the first row is given, so the count carries over pages. */
  firstNumber: number;
  showJobRole: boolean;
  onView: (result: AssessmentResult) => void;
}

const ResultsTable = ({
  results,
  firstNumber,
  showJobRole,
  onView,
}: ResultsTableProps) => {
  const columns = showJobRole ? JOB_COLUMNS : SCORE_COLUMNS;

  return (
    <div className="overflow-x-auto">
      <div role="table" aria-label="Results">
        <div
          role="row"
          className={`${columns} h-11 bg-[#F9F9F9] text-base font-medium text-black`}
        >
          <span role="columnheader" className="pl-2.5">
            S/N
          </span>
          <span role="columnheader">Name of Learner</span>
          <span role="columnheader">Email Address</span>
          {showJobRole && <span role="columnheader">Job Role</span>}
          <span role="columnheader">Score</span>
          {!showJobRole && <span role="columnheader">Score Percentage</span>}
          <span role="columnheader">Date Taken</span>
          <span role="columnheader">Status</span>
          <span role="columnheader">Action</span>
        </div>

        {results.map((result, index) => (
          <div
            key={result.id}
            role="row"
            className={`${columns} h-[72px] border-b border-gray-lightest text-base text-gray`}
          >
            <span role="cell" className="pl-2.5">
              {firstNumber + index}
            </span>
            <span role="cell" className="truncate pr-4">
              {result.name}
            </span>
            <span role="cell" className="truncate pr-4">
              {result.email}
            </span>
            {showJobRole && (
              <span role="cell" className="truncate pr-4">
                {result.jobRole}
              </span>
            )}
            <span role="cell">
              {result.score}/{result.outOf}
            </span>
            {!showJobRole && (
              <span role="cell">{formatPercent(percentageOf(result))}%</span>
            )}
            <span role="cell" className="whitespace-nowrap">
              {formatTakenAt(result.takenAt)}
            </span>
            <span role="cell">
              <ParticipantStatusPill status={result.status} />
            </span>
            <span role="cell">
              <button
                type="button"
                onClick={() => onView(result)}
                className="h-10 rounded-lg border border-gray-lightest bg-white px-3 text-base font-medium text-black transition-colors hover:bg-gray-faint"
              >
                View More
              </button>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResultsTable;
