"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

import { BreadcrumbsSkeleton } from "./preSpoilQuiz/components/BreadcrumbsSkeleton";

const MODULE_ROWS = [0, 1, 2];
const OVERVIEW_LINES = ["w-full", "w-full", "w-11/12", "w-2/3"];
const LEARNING_ITEMS = ["w-3/4", "w-2/3", "w-4/5"];

// Mirrors StartSpoilPage (./startSpoil.tsx): header, the module sidebar and the
// lesson view. Static headings stay real; anything that depends on the Spoylz
// is a placeholder.
const StartSpoilSkeleton = () => (
  <section
    className="min-h-screen bg-[#FAFAFA] px-4 py-8 sm:px-6 lg:px-20"
    role="status"
    aria-busy="true"
    aria-label="Loading Spoylz"
  >
    <div className="mx-auto max-w-[1280px]">
      {/* Header: breadcrumbs + Chat Tutor / Community */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <BreadcrumbsSkeleton />

        <div className="flex flex-wrap items-center gap-3">
          <Bone className="h-[50px] w-[140px]" rounded="rounded-[14px]" />
          <Bone className="h-12 w-[170px]" rounded="rounded-[14px]" />
        </div>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[295px_minmax(0,1fr)]">
        {/* Sidebar: Spoylz Content */}
        <aside className="rounded-[24px] border border-[#E6E6E6] bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-[#212529]">
              Spoylz Content
            </h2>
            <Bone className="h-5 w-12" />
          </div>

          {/* Expiry date */}
          <div className="mt-6 flex h-[21px] items-center gap-2">
            <Bone className="h-4 w-4 shrink-0" rounded="rounded-full" />
            <Bone className="h-3.5 w-36" tone="soft" />
          </div>

          {/* Modules */}
          <div className="mt-6 space-y-4">
            {MODULE_ROWS.map((row) => (
              <div
                key={row}
                className="flex items-start gap-3 rounded-[16px] border border-[#E9E9E9] bg-white px-4 py-4"
              >
                <Bone className="mt-1 h-5 w-5 shrink-0" rounded="rounded-[6px]" />
                <div className="min-w-0 flex-1">
                  <BoneLine line="h-4" bar="h-3" width="w-16" />
                  <BoneLine
                    line="h-[22.5px]"
                    bar="h-4"
                    width="w-3/4"
                    tone="base"
                    className="mt-1"
                  />
                </div>
                <Bone className="mt-1 h-[18px] w-[18px] shrink-0" tone="soft" />
              </div>
            ))}
          </div>
        </aside>

        {/* Lesson view */}
        <div className="min-w-0">
          {/* Hero */}
          <Bone
            className="aspect-[16/9] min-h-[240px] w-full"
            rounded="rounded-[24px]"
          />

          <div className="mt-7">
            {/* Lesson title + progress */}
            <BoneLine
              line="h-[35px]"
              bar="h-6"
              width="w-3/4 sm:w-1/2"
              tone="base"
            />
            <BoneLine line="h-5" bar="h-3.5" width="w-40" className="mt-2" />

            {/* Overview */}
            <div className="mt-8">
              <h2 className="text-[16px] font-semibold text-[#212529]">
                Overview
              </h2>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Bone className="h-7 w-20" tone="soft" rounded="rounded-[8px]" />
                <div className="flex items-center gap-2">
                  <Bone className="h-7 w-7 shrink-0" rounded="rounded-full" />
                  <Bone className="h-4 w-28" tone="soft" />
                </div>
              </div>

              <div className="mt-5 max-w-[820px]">
                {OVERVIEW_LINES.map((width, index) => (
                  <BoneLine key={index} line="h-8" bar="h-4" width={width} />
                ))}
              </div>
            </div>

            {/* What you will learn */}
            <div className="mt-8">
              <h3 className="text-[16px] font-semibold text-[#212529]">
                What you will learn
              </h3>

              <div className="mt-4 space-y-4">
                {LEARNING_ITEMS.map((width, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <Bone className="mt-1 h-3.5 w-3.5 shrink-0" />
                    <BoneLine
                      line="h-7"
                      bar="h-4"
                      width={width}
                      className="flex-1"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Complete Lesson */}
            <Bone className="mt-10 h-14 w-full" rounded="rounded-[14px]" />
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default StartSpoilSkeleton;
