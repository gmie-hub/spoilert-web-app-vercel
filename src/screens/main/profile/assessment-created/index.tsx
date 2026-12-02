"use client";

import { useDeferredValue, useMemo, useState } from "react";

import Image from "next/image";
import toast from "react-hot-toast";
import { LuListFilter } from "react-icons/lu";

import EmptyImage from "@spt/assets/icons/Empty Image.svg";
import Button from "@spt/components/button";
import NoData from "@spt/components/noData";
import UnfinishedAssessmentBanner from "@spt/screens/main/assessmentPortal/UnfinishedAssessmentBanner";
import { useStartNewAssessment } from "@spt/screens/main/assessmentPortal/useStartNewAssessment";

import AssessmentCard from "./AssessmentCard";
import AssessmentsListSkeleton from "./AssessmentsListSkeleton";
import PageTabs from "./PageTabs";
import SearchField from "./SearchField";
import { useCreatedAssessments } from "./useAssessments";

import type { AssessmentStatus } from "./types";

type TabId = "all" | "active" | "expired" | "drafts";

const TAB_LABELS: Record<Exclude<TabId, "all">, string> = {
  active: "Active",
  expired: "Expired",
  drafts: "Drafts",
};

// A scheduled assessment is published and only waiting for its time, so it
// sits with the active ones.
const matchesTab = (status: AssessmentStatus, tab: TabId) => {
  switch (tab) {
    case "active":
      return status === "active" || status === "scheduled";
    case "expired":
      return status === "expired";
    case "drafts":
      return status === "draft";
    default:
      return true;
  }
};

const AssessmentCreatedPage = () => {
  const { assessments, isLoading, isError, errorMessage } =
    useCreatedAssessments();

  const [tab, setTab] = useState<TabId>("all");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const visible = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();

    return assessments.filter(
      (assessment) =>
        matchesTab(assessment.status, tab) &&
        (!term || assessment.title.toLowerCase().includes(term)),
    );
  }, [assessments, tab, deferredSearch]);

  const tabs = [
    { id: "all" as const, label: `All (${assessments.length})` },
    ...(Object.keys(TAB_LABELS) as Exclude<TabId, "all">[]).map((id) => ({
      id,
      label: TAB_LABELS[id],
    })),
  ];

  // A new assessment starts from an empty draft (asking first while one is
  // unfinished).
  const { start: handleCreate, confirmModal } = useStartNewAssessment();

  const renderBody = () => {
    if (isLoading) return <AssessmentsListSkeleton />;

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

    // Nothing created yet: the tabs have nothing to sort, so they sit inside
    // the card with the invitation to make the first one.
    if (assessments.length === 0) {
      return (
        <div className="rounded-xl bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.05)]">
          <PageTabs
            label="Assessments"
            tabs={tabs.slice(0, 1)}
            active="all"
            onChange={setTab}
          />

          <div className="flex flex-col items-center px-2 pb-0 pt-14 text-center">
            <Image
              src={EmptyImage}
              alt=""
              width={133}
              height={158}
              unoptimized
              aria-hidden="true"
            />

            <h2 className="mt-5 text-xl font-semibold text-black">
              You Haven’t Created Any Assessment Yet
            </h2>
            <p className="mt-4 max-w-[700px] text-base leading-6 text-gray">
              Any assessment you create will appear here. Create an assessment
              to test learners’ knowledge, track their participation, and
              record attendance.
            </p>

            <Button className="mt-10 w-full max-w-[735px]" onClick={handleCreate}>
              Create Assessment
            </Button>
          </div>
        </div>
      );
    }

    return (
      <>
        <PageTabs
          label="Assessments"
          tabs={tabs}
          active={tab}
          onChange={setTab}
        />

        <div className="mt-6 flex items-center justify-between gap-4">
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder="Search for an assessment ..."
          />

          {/* Filtering has no design yet. */}
          <button
            type="button"
            onClick={() => toast("Filtering is coming soon.")}
            className="flex h-12 w-[120px] shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-lightest bg-white text-base text-gray transition-colors hover:border-gray-darkest"
          >
            <LuListFilter aria-hidden="true" className="size-5" />
            Filter
          </button>
        </div>

        <div className="mt-6">
          {visible.length > 0 ? (
            <div className="grid auto-rows-fr grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {visible.map((assessment) => (
                <AssessmentCard key={assessment.id} assessment={assessment} />
              ))}
            </div>
          ) : (
            <div className="px-4 py-10">
              <NoData
                heading="No Assessment Found"
                description={
                  search.trim()
                    ? "Try a different search term to find the assessment you are looking for."
                    : "There are no assessments in this tab yet."
                }
              />
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-8 md:px-10 xl:px-[100px]">
      <h1 className="text-2xl font-semibold leading-9 text-black">
        Assessment Spoylz Created
      </h1>

      <UnfinishedAssessmentBanner className="mt-6" />

      <div className="mt-6">{renderBody()}</div>

      {confirmModal}
    </div>
  );
};

export default AssessmentCreatedPage;
