"use client";

import { useRouter } from "next/navigation";

import Button from "@spt/components/button";
import NoData from "@spt/components/noData";
import BackLink from "@spt/screens/main/assessmentPortal/BackLink";

import {
  formatDuration,
  formatResultDate,
  formatTakenTime,
} from "../format";
import { assessmentPath } from "../paths";
import { useAssessmentResult } from "../useAssessments";

import QuestionBreakdown from "./QuestionBreakdown";
import ResultSkeleton from "./ResultSkeleton";
import ScoreRing from "./ScoreRing";

interface ResultPageProps {
  assessmentId: string;
  resultId: string;
}

// "Tolu Adeyemi" → "TA", for the circle that stands in for a photo.
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

const FactBox = ({ label, value }: { label: string; value: string }) => (
  <div className="min-w-0 rounded-lg border border-gray-lightest bg-white px-4 py-[15px]">
    <p className="text-sm leading-5 text-gray">{label}</p>
    <p className="mt-1 break-words text-xl font-semibold leading-7 text-black">
      {value}
    </p>
  </div>
);

const ResultPage = ({ assessmentId, resultId }: ResultPageProps) => {
  const router = useRouter();
  const { result, isLoading, isError, errorMessage } = useAssessmentResult(
    assessmentId,
    resultId,
  );

  // Back to the Results tab the reader came from.
  const goBack = () => router.push(assessmentPath(assessmentId, "results"));

  const renderBody = () => {
    if (isLoading) return <ResultSkeleton />;

    if (isError) {
      return (
        <p
          role="alert"
          className="rounded-2xl border border-red/20 bg-red/10 p-6 text-red"
        >
          {errorMessage}
        </p>
      );
    }

    if (!result) {
      return (
        <div className="px-4 py-10">
          <NoData
            heading="Result Not Found"
            description="This result doesn’t exist, or it has been removed."
          >
            <div className="flex justify-center">
              <Button className="w-full max-w-[360px]" onClick={goBack}>
                Back To Results
              </Button>
            </div>
          </NoData>
        </div>
      );
    }

    // The three facts every result has, then whatever the assessment asked
    // each person to fill in (candidate ID, job role, phone number…).
    const facts = [
      { label: "Date Taken", value: formatResultDate(result.takenAt) },
      { label: "Time Taken", value: formatTakenTime(result.takenAt) },
      { label: "Duration", value: formatDuration(result.durationSeconds) },
      ...result.info,
    ];

    return (
      <>
        <h1 className="text-2xl font-semibold leading-9 text-black">
          User Result
        </h1>

        <div className="mt-6 rounded-xl bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-lightest px-5 py-7 sm:px-7">
            <div className="flex min-w-0 items-center gap-5">
              <span
                aria-hidden="true"
                className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-[#D6DEF8] text-base font-semibold text-[#0B5368]"
              >
                {initialsOf(result.name)}
              </span>

              <div className="min-w-0">
                <p className="truncate text-2xl font-semibold leading-8 text-black">
                  {result.name}
                </p>
                <p className="mt-1 truncate text-base leading-6 text-gray">
                  {result.email}
                </p>
              </div>
            </div>

            <ScoreRing score={result.score} outOf={result.outOf} />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact) => (
              <FactBox key={fact.label} {...fact} />
            ))}
          </div>

          <div className="mt-8">
            <QuestionBreakdown answers={result.answers} />
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-4 md:px-10 xl:px-[100px]">
      <BackLink onClick={goBack} />
      <div className="mt-4">{renderBody()}</div>
    </div>
  );
};

export default ResultPage;
