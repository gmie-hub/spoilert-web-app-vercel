"use client";

import { useDeferredValue, useMemo, useState } from "react";

import NoData from "@spt/components/noData";
import SearchField from "@spt/screens/main/profile/assessment-created/SearchField";

import PublicAssessmentCard from "./PublicAssessmentCard";
import PublicAssessmentsSkeleton from "./PublicAssessmentsSkeleton";
import { usePublicAssessments } from "./usePublicAssessments";

// Every public assessment, with a search over their titles.
const AssessmentSpoylzPage = () => {
  const { assessments, isLoading, isError, errorMessage } =
    usePublicAssessments();

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const visible = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();

    return term
      ? assessments.filter((assessment) =>
          assessment.title.toLowerCase().includes(term),
        )
      : assessments;
  }, [assessments, deferredSearch]);

  const renderBody = () => {
    if (isLoading) return <PublicAssessmentsSkeleton />;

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

    if (visible.length === 0) {
      return (
        <div className="px-4 py-10">
          <NoData
            heading={
              search.trim() ? "No Assessment Found" : "No Assessment Yet"
            }
            description={
              search.trim()
                ? "Try a different search term to find the assessment you are looking for."
                : "Public assessments will appear here once tutors publish them."
            }
          />
        </div>
      );
    }

    return (
      <div className="grid auto-rows-fr grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((assessment) => (
          <PublicAssessmentCard key={assessment.id} assessment={assessment} />
        ))}
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-12 md:px-10 xl:px-[100px]">
      <h1 className="text-2xl font-semibold leading-9 text-black">
        Assessment Spoylz
      </h1>

      <div className="mt-6">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search for an assessment ..."
        />
      </div>

      <div className="mt-6">{renderBody()}</div>
    </div>
  );
};

export default AssessmentSpoylzPage;
