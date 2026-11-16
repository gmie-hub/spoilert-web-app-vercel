"use client";

import { useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import Button from "@spt/components/button";
import NoData from "@spt/components/noData";
import BackLink from "@spt/screens/main/assessmentPortal/BackLink";
import { CREATE_ASSESSMENT_PATH } from "@spt/screens/main/assessmentPortal/content";
import { PencilIcon } from "@spt/screens/main/assessmentPortal/icons";
import { useCreateAssessmentStore } from "@spt/store/createAssessmentStore";

import { TypeChip } from "../badges";
import PageTabs from "../PageTabs";
import { ASSESSMENTS_CREATED_PATH, assessmentPath } from "../paths";
import { assessmentToDraft } from "../toDraft";
import { useCreatedAssessment } from "../useAssessments";

import AssessmentDetailSkeleton from "./AssessmentDetailSkeleton";
import OverviewTab from "./OverviewTab";
import ParticipantsTab from "./participants/ParticipantsTab";
import ResultsTab from "./results/ResultsTab";

type DetailTabId = "overview" | "participants" | "results" | "analytics";

const TABS: { id: DetailTabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "participants", label: "Participants" },
  { id: "results", label: "Results" },
  { id: "analytics", label: "Analytics" },
];

const tabFromAddress = (value: string | null): DetailTabId =>
  TABS.find((option) => option.id === value)?.id ?? "overview";

const AssessmentDetailPage = ({ assessmentId }: { assessmentId: string }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { assessment, isLoading, isError, errorMessage } =
    useCreatedAssessment(assessmentId);

  // The open tab is kept in the address (?tab=results), so coming back from a
  // result lands on the Results tab, not the Overview.
  const [tab, setTabState] = useState<DetailTabId>(() =>
    tabFromAddress(searchParams.get("tab")),
  );

  const setTab = (next: DetailTabId) => {
    setTabState(next);
    window.history.replaceState(
      null,
      "",
      assessmentPath(assessmentId, next === "overview" ? undefined : next),
    );
  };

  const goBack = () => router.push(ASSESSMENTS_CREATED_PATH);

  // Editing reuses the create flow: the assessment is loaded into the draft
  // and opened at its Overview, with everything already filled in.
  const handleEdit = () => {
    if (!assessment) return;

    useCreateAssessmentStore
      .getState()
      .loadAssessment(assessmentToDraft(assessment));
    router.push(CREATE_ASSESSMENT_PATH);
  };

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="mt-4">
          <AssessmentDetailSkeleton />
        </div>
      );
    }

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

    if (!assessment) {
      return (
        <div className="px-4 py-10">
          <NoData
            heading="Assessment Not Found"
            description="This assessment doesn’t exist, or it has been removed."
          >
            <div className="flex justify-center">
              <Button className="w-full max-w-[360px]" onClick={goBack}>
                Back To Assessments
              </Button>
            </div>
          </NoData>
        </div>
      );
    }

    // Participants, results and analytics only exist once the assessment has
    // been open, so a scheduled one or a draft has just the overview, with no
    // tabs and no type tag under the title.
    const hasResults =
      assessment.status === "active" || assessment.status === "expired";

    return (
      <>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-semibold leading-9 text-black">
              {assessment.title}
            </h1>
            {hasResults && (
              <div className="mt-4">
                <TypeChip type={assessment.type} />
              </div>
            )}
          </div>

          <Button
            className="w-full shrink-0 md:w-[254px]"
            iconLeft={<PencilIcon size={20} />}
            onClick={handleEdit}
          >
            Edit Assessment
          </Button>
        </div>

        {hasResults && (
          <div className="mt-5">
            <PageTabs
              label="Assessment sections"
              tabs={TABS}
              active={tab}
              onChange={setTab}
            />
          </div>
        )}

        <div className="mt-6">
          {!hasResults || tab === "overview" ? (
            <OverviewTab
              assessment={assessment}
              onSeeAllSubmissions={() => setTab("results")}
            />
          ) : tab === "participants" ? (
            <ParticipantsTab assessment={assessment} />
          ) : tab === "results" ? (
            <ResultsTab assessment={assessment} />
          ) : (
            // The other sections have no design yet.
            <p className="rounded-xl bg-gray-faint px-4 py-16 text-center text-base text-gray">
              {TABS.find((option) => option.id === tab)?.label} is coming soon.
            </p>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-4 md:px-10 xl:px-[100px]">
      <BackLink onClick={goBack} />
      {renderBody()}
    </div>
  );
};

export default AssessmentDetailPage;
