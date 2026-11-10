"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

const MODULE_ROWS = [0, 1, 2, 3];

// A label + value pair as drawn in LearnerProgressView's Progress card.
const Field = ({ labelWidth, valueWidth }: { labelWidth: string; valueWidth: string }) => (
  <div>
    <BoneLine line="h-4" bar="h-3" width={labelWidth} className="mb-1" />
    <BoneLine line="h-5" bar="h-3.5" width={valueWidth} tone="base" />
  </div>
);

// Mirrors LearnerProgressView: breadcrumb bar, learner avatar + message button,
// and the two cards (Progress / Progress Breakdown). Static headings stay real.
export const LearnerProgressSkeleton = () => (
  <div
    className="min-h-screen w-full bg-white"
    role="status"
    aria-busy="true"
    aria-label="Loading learner progress"
  >
    <div className="md:px-25">
      {/* Breadcrumb: Back | My Spoylz / Spoylz Details / Enrolled Learners / Learner's Progress */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-[#F1F4F7] bg-white px-4 py-3">
        <Bone className="h-5 w-14" />
        <span className="text-[#C4C4C4]">|</span>
        <nav className="flex flex-wrap items-center gap-1 text-sm text-[#C4C4C4]">
          <Bone className="h-4 w-16" tone="soft" />
          <span>/</span>
          <Bone className="h-4 w-24" tone="soft" />
          <span>/</span>
          <Bone className="h-4 w-28" tone="soft" />
          <span>/</span>
          <Bone className="h-4 w-28" />
        </nav>
      </div>

      <div className="px-4 py-6 sm:px-6">
        <h1 className="mb-5 text-xl font-semibold text-[#20262D]">
          Enrolled Learners
        </h1>

        {/* Avatar + Send A Message */}
        <div className="mb-7 flex items-center gap-4">
          <Bone className="h-14 w-14 shrink-0" rounded="rounded-full" />
          <Bone className="h-[42px] w-40" rounded="rounded-xl" />
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Progress */}
          <div className="rounded-2xl border border-[#E9EEF2] bg-white p-5">
            <h2 className="mb-4 border-b border-[#E9EEF2] pb-3 text-base font-semibold text-[#20262D]">
              Progress
            </h2>

            <div className="border-b border-[#E9EEF2] py-4">
              <BoneLine line="h-4" bar="h-3" width="w-28" className="mb-1" />
              <BoneLine line="h-6" bar="h-4" width="w-44" tone="base" />
            </div>
            {[
              ["w-16", "w-10", "w-28", "w-8"],
              ["w-28", "w-8", "w-28", "w-8"],
            ].map(([leftLabel, leftValue, rightLabel, rightValue]) => (
              <div
                key={leftLabel + rightLabel}
                className="grid grid-cols-2 border-b border-[#E9EEF2] py-4"
              >
                <Field labelWidth={leftLabel} valueWidth={leftValue} />
                <Field labelWidth={rightLabel} valueWidth={rightValue} />
              </div>
            ))}
            {["w-28", "w-28"].map((labelWidth, index) => (
              <div key={index} className="border-b border-[#E9EEF2] py-4">
                <Field labelWidth={labelWidth} valueWidth="w-56" />
              </div>
            ))}
            <div className="grid grid-cols-2 border-b border-[#E9EEF2] py-4">
              <Field labelWidth="w-36" valueWidth="w-8" />
              <Field labelWidth="w-36" valueWidth="w-8" />
            </div>
            <div className="grid grid-cols-2 py-4">
              <Field labelWidth="w-24" valueWidth="w-24" />
              <Field labelWidth="w-12" valueWidth="w-20" />
            </div>
          </div>

          {/* Progress Breakdown */}
          <div className="rounded-2xl border border-[#E9EEF2] bg-white p-5">
            <h2 className="mb-4 border-b border-[#E9EEF2] pb-3 text-base font-semibold text-[#20262D]">
              Progress Breakdown
            </h2>

            {MODULE_ROWS.map((row) => (
              <div
                key={row}
                className={`py-4 ${row < MODULE_ROWS.length - 1 ? "border-b border-[#E9EEF2]" : ""}`}
              >
                <BoneLine line="h-4" bar="h-3" width="w-32" className="mb-1" />
                <BoneLine line="h-5" bar="h-3.5" width="w-3/5" tone="base" className="mb-2" />
                <Bone className="h-6 w-24" tone="soft" rounded="rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);
