"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

const STAT_CHIPS = ["w-16", "w-[72px]", "w-16"];
const GUIDANCE_LINES = ["w-full", "w-full", "w-full", "w-2/3"];

// Mirrors SpoilOverview (./index.tsx): same shells, paddings and line heights,
// so nothing moves when the Spoylz lands. Static text stays real.
const SpoilOverviewSkeleton = () => (
  <section
    className="min-h-screen px-4 py-8 sm:px-6 lg:px-20"
    role="status"
    aria-busy="true"
    aria-label="Loading Spoylz overview"
  >
    <div className="mx-auto">
      {/* Back */}
      <Bone className="h-5 w-16" />

      <div className="mx-auto mt-8 max-w-[640px] rounded-[20px] border border-[#E8E8E8] px-6 py-8 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:px-8">
        <h1 className="text-[18px] font-semibold text-[#212529]">
          Spoylz Overview
        </h1>

        {/* Title, tutor and stat chips */}
        <div className="mt-6 rounded-2xl bg-[#F7F7F7] p-4 sm:p-5">
          <BoneLine line="h-7" bar="h-5" width="w-2/3" tone="base" />

          <div className="mt-4 flex items-center gap-2">
            <Bone className="h-6 w-6 shrink-0" rounded="rounded-full" />
            <Bone className="h-4 w-32" tone="soft" />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {STAT_CHIPS.map((width, index) => (
              <div
                key={index}
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-white px-3"
              >
                <Bone className="h-4 w-4 shrink-0" rounded="rounded-full" />
                <Bone className={`h-4 ${width}`} />
              </div>
            ))}
          </div>
        </div>

        {/* Guidance (text-[15px] leading-8) */}
        <div className="mt-6">
          {GUIDANCE_LINES.map((width, index) => (
            <BoneLine key={index} line="h-8" bar="h-4" width={width} />
          ))}
        </div>

        {/* CTA */}
        <Bone className="mt-8 h-12 w-full" rounded="rounded-xl" />
      </div>
    </div>
  </section>
);

export default SpoilOverviewSkeleton;
