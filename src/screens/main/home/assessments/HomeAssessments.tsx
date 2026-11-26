"use client";

import { useRouter } from "next/navigation";

import Button from "@spt/components/button";
import WebsiteSection from "@spt/components/websiteSection";

import { PUBLIC_ASSESSMENTS_PATH } from "./paths";
import PublicAssessmentCard from "./PublicAssessmentCard";
import { usePublicAssessments } from "./usePublicAssessments";

// How many show on the home page; the rest are on the Assessment Spoylz page.
// "View All Assessments" appears only once there are this many or more: with
// fewer, every one of them is already here.
const HOME_LIMIT = 8;

// The public assessments, under the categories. The section is left out while
// they load and when there are none, so the home page doesn't jump around for
// a section that may not be there; a failure to load is still said.
const HomeAssessments = () => {
  const router = useRouter();
  const { assessments, isLoading, isError, errorMessage } =
    usePublicAssessments();

  if (isLoading) return null;

  if (!isError && assessments.length === 0) return null;

  const showViewAll = assessments.length >= HOME_LIMIT;

  return (
    <WebsiteSection
      contained
      className="w-full border-t border-gray-lightest pb-14 pt-10"
    >
      <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-0">
        <h2 className="text-xl font-semibold">Assessment</h2>

        {showViewAll && (
          <Button
            onClick={() => router.push(PUBLIC_ASSESSMENTS_PATH)}
            className="w-full text-[16px] sm:w-auto"
          >
            View All Assessments
          </Button>
        )}
      </div>

      {isError ? (
        <p
          role="alert"
          className="rounded-2xl border border-red/20 bg-red/10 p-6 text-red"
        >
          {errorMessage}
        </p>
      ) : (
        <div className="grid auto-rows-fr grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {assessments.slice(0, HOME_LIMIT).map((assessment) => (
            <PublicAssessmentCard key={assessment.id} assessment={assessment} />
          ))}
        </div>
      )}
    </WebsiteSection>
  );
};

export default HomeAssessments;
