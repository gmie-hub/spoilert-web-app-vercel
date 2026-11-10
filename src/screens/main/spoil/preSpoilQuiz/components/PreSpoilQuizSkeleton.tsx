"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

import { BreadcrumbsSkeleton } from "./BreadcrumbsSkeleton";

const DESCRIPTION_LINES = ["w-full", "w-full", "w-3/4"];
const STAT_ROWS = ["w-28", "w-36", "w-32", "w-28"];

// Mirrors PreSpoilQuizPage's intro: breadcrumbs, the quiz title and the card
// with the illustration, description, stats and start button.
export const PreSpoilQuizSkeleton = () => (
  <section
    className="min-h-screen px-4 py-8 sm:px-6 lg:px-20"
    role="status"
    aria-busy="true"
    aria-label="Loading quiz"
  >
    <div className="mx-auto max-w-[1100px]">
      <BreadcrumbsSkeleton />

      <div className="mx-auto mt-10 max-w-[650px]">
        {/* Title (text-lg / sm:text-xl) */}
        <BoneLine line="h-7" bar="h-5" width="w-56" tone="base" />

        <div className="mt-6 rounded-[20px] border border-[#E8E8E8] bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-6">
          {/* Illustration */}
          <div className="flex justify-center">
            <Bone className="h-[140px] w-[180px]" tone="soft" rounded="rounded-2xl" />
          </div>

          {/* Description (leading-8) */}
          <div className="mt-8 max-w-[560px]">
            {DESCRIPTION_LINES.map((width, index) => (
              <BoneLine key={index} line="h-8" bar="h-4" width={width} />
            ))}
          </div>

          {/* Stats */}
          <div className="mt-8 space-y-4">
            {STAT_ROWS.map((width, index) => (
              <div key={index} className="flex h-6 items-center gap-3">
                <Bone className="h-6 w-6 shrink-0" rounded="rounded-full" />
                <Bone className={`h-4 ${width}`} tone="soft" />
              </div>
            ))}
          </div>

          {/* Start */}
          <Bone className="mt-10 h-12 w-full" rounded="rounded-xl" />
        </div>
      </div>
    </div>
  </section>
);
