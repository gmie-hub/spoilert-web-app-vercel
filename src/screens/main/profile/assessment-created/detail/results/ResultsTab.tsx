"use client";

import { useMemo, useState } from "react";

import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import EmptyImage from "@spt/assets/icons/Empty Image.svg";

import { resultPath } from "../../paths";
import { useAssessmentResults } from "../../useAssessments";
import TablePagination from "../TablePagination";

import {
  buildResultsCsv,
  downloadResultsCsv,
  resultsFileName,
} from "./resultsCsv";
import ResultsFilterDrawer from "./ResultsFilterDrawer";
import {
  NO_FILTERS,
  type ResultFilters,
  applyResultFilters,
  countActiveFilters,
} from "./resultsFilters";
import ResultsSkeleton from "./ResultsSkeleton";
import ResultsTable from "./ResultsTable";
import ResultsToolbar from "./ResultsToolbar";

import type { AssessmentDetail } from "../../types";

const PAGE_SIZE = 7;

// The assessments that are for a job ask each person for their role, so their
// results show it.
const asksForJobRole = ({ type }: AssessmentDetail) =>
  type === "job-recruitment" || type === "job-promotion";

const ResultsTab = ({ assessment }: { assessment: AssessmentDetail }) => {
  const router = useRouter();
  const { results, isLoading, isError, errorMessage } = useAssessmentResults(
    assessment.id,
  );

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<ResultFilters>(NO_FILTERS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);

  const showJobRole = asksForJobRole(assessment);

  const filtered = useMemo(
    () => applyResultFilters(results, search, filters),
    [results, search, filters],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // Everything the search and filters leave, not just the page on screen.
  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error("There are no results to export.", { id: "results-export" });
      return;
    }

    downloadResultsCsv(
      resultsFileName(assessment.title),
      buildResultsCsv(filtered, showJobRole),
    );
  };

  if (isLoading) return <ResultsSkeleton />;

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

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center px-2 pb-10 pt-10 text-center">
        <Image
          src={EmptyImage}
          alt=""
          width={133}
          height={158}
          unoptimized
          aria-hidden="true"
        />

        <h2 className="mt-5 text-xl font-semibold text-black">
          No Result Yet
        </h2>
        <p className="mt-2 max-w-[520px] text-base leading-6 text-gray">
          Results will appear here once participants have finished this
          assessment.
        </p>
      </div>
    );
  }

  return (
    <div>
      <ResultsToolbar
        search={search}
        onSearch={(value) => {
          setSearch(value);
          setPage(1);
        }}
        activeFilters={countActiveFilters(filters)}
        onFilter={() => setDrawerOpen(true)}
        onExport={handleExport}
      />

      <div className="mt-4">
        {filtered.length > 0 ? (
          <ResultsTable
            results={visible}
            firstNumber={(currentPage - 1) * PAGE_SIZE + 1}
            showJobRole={showJobRole}
            onView={(result) =>
              router.push(resultPath(assessment.id, result.id))
            }
          />
        ) : (
          <p className="rounded-xl bg-gray-faint px-4 py-12 text-center text-base text-gray">
            No result matches your search or filters.
          </p>
        )}
      </div>

      <TablePagination
        page={currentPage}
        totalPages={totalPages}
        onChange={setPage}
      />

      {drawerOpen && (
        <ResultsFilterDrawer
          filters={filters}
          onApply={(applied) => {
            setFilters(applied);
            setPage(1);
            setDrawerOpen(false);
          }}
          onReset={() => {
            setFilters(NO_FILTERS);
            setPage(1);
          }}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </div>
  );
};

export default ResultsTab;
