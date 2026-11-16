"use client";

import { useDeferredValue, useMemo, useState } from "react";

import NoData from "@spt/components/noData";
import PublicAssessmentCard from "@spt/screens/main/home/assessments/PublicAssessmentCard";
import type { AttemptStatus } from "@spt/screens/main/home/assessments/types";
import PageTabs from "@spt/screens/main/profile/assessment-created/PageTabs";
import SearchField from "@spt/screens/main/profile/assessment-created/SearchField";

import CompletedAssessmentCard from "./CompletedAssessmentCard";
import MyAssessmentsSkeleton from "./MyAssessmentsSkeleton";
import { useMyAssessments } from "./useMyAssessments";


// The tab is the assessment's own `attempt`: "taken" is the Completed tab.
const TABS: { id: AttemptStatus; label: string }[] = [
  { id: "not-taken", label: "Not Taken" },
  { id: "taken", label: "Completed" },
];

const EMPTY_COPY: Record<AttemptStatus, { heading: string; description: string }> =
  {
    "not-taken": {
      heading: "No Assessment To Take",
      description: "Assessments waiting for you to take them will appear here.",
    },
    taken: {
      heading: "No Completed Assessment Yet",
      description: "Assessments you complete will appear here with your score.",
    },
  };

// The learner's own assessments: the ones still to take and the ones already
// handed in with their score.
const MyAssessmentsPage = () => {
  const { assessments, isLoading, isError, errorMessage } = useMyAssessments();

  const [tab, setTab] = useState<AttemptStatus>("not-taken");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const visible = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();

    return assessments.filter(
      (assessment) =>
        assessment.attempt === tab &&
        (!term || assessment.title.toLowerCase().includes(term)),
    );
  }, [assessments, tab, deferredSearch]);

  const renderBody = () => {
    if (isLoading) return <MyAssessmentsSkeleton tab={tab} />;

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
      const searching = search.trim().length > 0;

      return (
        <div className="flex min-h-[420px] items-center justify-center px-4 py-10 text-center">
          <NoData
            heading={searching ? "No Assessment Found" : EMPTY_COPY[tab].heading}
            description={
              searching
                ? "Try a different search term to find the assessment you are looking for."
                : EMPTY_COPY[tab].description
            }
          />
        </div>
      );
    }

    return (
      <div className="grid auto-rows-fr grid-cols-1 gap-6 lg:grid-cols-2">
        {visible.map((assessment) =>
          tab === "taken" ? (
            <CompletedAssessmentCard key={assessment.id} assessment={assessment} />
          ) : (
            <PublicAssessmentCard key={assessment.id} assessment={assessment} />
          ),
        )}
      </div>
    );
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-black">My Assessments</h2>

      <div className="mt-5">
        <PageTabs
          label="My assessments"
          tabs={TABS}
          active={tab}
          onChange={setTab}
          stretch
        />
      </div>

      <div className="mt-4">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search for an assessment ..."
          stretch
        />
      </div>

      <div className="mt-6">{renderBody()}</div>
    </div>
  );
};

export default MyAssessmentsPage;
