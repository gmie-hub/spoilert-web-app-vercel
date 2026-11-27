"use client";

import { useEffect } from "react";

import Image from "next/image";
import { useRouter } from "next/navigation";

import ExcellentGif from "@spt/assets/images/excellent.gif";
import Button from "@spt/components/button";
import { assessmentIntroPath } from "@spt/screens/main/home/assessments/paths";
import {
  formatDuration,
  formatPercent,
  formatResultDate,
  formatTakenTime,
} from "@spt/screens/main/profile/assessment-created/format";
import { useTakeAssessmentStore } from "@spt/store/takeAssessmentStore";

import { percentOf } from "./format";
import PageFrame from "./PageFrame";
import ResultSkeleton from "./ResultSkeleton";
import { useIsClient } from "./useIsClient";

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-lightest bg-[#FBFBFB] px-3 py-3">
    <dt className="text-sm text-gray">{label}</dt>
    <dd className="text-right text-sm font-semibold text-black sm:text-base">
      {value}
    </dd>
  </div>
);

// What the learner sees after handing in: their score, and when and how long it
// took. The result is the one the submission returned, kept for this tab.
const ResultPage = ({ assessmentId }: { assessmentId: string }) => {
  const router = useRouter();
  const isClient = useIsClient();

  const stored = useTakeAssessmentStore((state) => state.outcome);
  const outcome = stored?.assessmentId === assessmentId ? stored : null;

  // No result for this assessment (opened directly, or from another tab): back
  // to its own page.
  useEffect(() => {
    if (!isClient || outcome) return;

    router.replace(assessmentIntroPath(assessmentId));
  }, [isClient, outcome, assessmentId, router]);

  if (!isClient || !outcome) {
    return (
      <PageFrame>
        <ResultSkeleton />
      </PageFrame>
    );
  }

  // The API's own figure, exactly as it gives it ("6.67"); worked out from the
  // score only for a result kept from before it was read.
  const percent = outcome.percent ?? percentOf(outcome.score, outcome.outOf);
  const percentText = percent === null ? null : `${formatPercent(percent)}%`;
  // A pass mark may not be set, in which case there is only the percentage.
  const verdict =
    outcome.passed === null
      ? (percentText ?? "")
      : `${outcome.passed ? "Passed" : "Failed"}${
          percentText ? ` (${percentText})` : ""
        }`;

  const handleBackToHome = () => {
    useTakeAssessmentStore.getState().clear();
    router.push("/");
  };

  return (
    <PageFrame crumb={outcome.title}>
      <div className="mx-auto w-full max-w-[717px] rounded-2xl bg-white p-5 text-center shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-10">
        {/* The celebration is for a pass only. */}
        {outcome.passed === true && (
          <Image
            src={ExcellentGif}
            alt=""
            width={220}
            height={171}
            unoptimized
            priority
            className="mx-auto mb-2 h-auto w-44 sm:w-[220px]"
          />
        )}

        <h1 className="text-xl font-semibold text-black sm:text-2xl">
          Assessment Submitted!
        </h1>
        <p className="mt-2 text-sm text-gray sm:text-base">
          Your assessment has been completed successfully.
        </p>

        <div className="mt-6 rounded-xl border border-gray-lightest p-3 text-left">
          <div className="rounded-lg bg-blue-lightest px-4 py-4 text-center">
            <p className="text-xs font-medium uppercase tracking-[0.1em] text-gray-darkest">
              Your Score
            </p>

            <p className="mt-2 text-black">
              <span className="text-4xl font-semibold sm:text-[44px] sm:leading-[52px]">
                {outcome.score}
              </span>
              <span className="text-base text-gray">/{outcome.outOf}</span>
            </p>

            {verdict && (
              <p className="mt-2 text-sm font-semibold text-blue">{verdict}</p>
            )}
          </div>

          <dl className="mt-3 flex flex-col gap-2">
            {/* When it was started; a result kept from before that was read
                only has the hand-in time. */}
            <DetailRow
              label="Date Taken"
              value={formatResultDate(outcome.startedAt ?? outcome.submittedAt)}
            />
            <DetailRow
              label="Time Completed"
              value={formatTakenTime(outcome.submittedAt)}
            />
            <DetailRow
              label="Time Spent"
              value={formatDuration(outcome.durationSeconds)}
            />
          </dl>
        </div>

        <Button
          variant="darkBlue"
          className="mt-6 w-full sm:mt-8"
          onClick={handleBackToHome}
        >
          Back to Home
        </Button>
      </div>
    </PageFrame>
  );
};

export default ResultPage;
