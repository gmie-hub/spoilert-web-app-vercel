"use client";

import Card from "@spt/components/card";
import Bone, { BoneLine } from "@spt/components/skeleton";

const STAT_CHIPS = [0, 1, 2];
const LEARN_ITEMS = [0, 1, 2, 3];
const DESCRIPTION_LINES = ["w-full", "w-full", "w-11/12", "w-2/3"];

// Mirrors SpoilDetails (./spoilDetails.tsx): hero, the title block, the pricing
// card that overlaps the hero on lg+, and the Overview tab with the Reviews card.
export default function SpoilDetailsSkeleton() {
  return (
    <section
      className="relative w-full bg-white"
      role="status"
      aria-busy="true"
      aria-label="Loading Spoylz details"
    >
      {/* Hero */}
      <Bone className="h-[280px] w-full sm:h-[320px] md:h-[420px]" rounded="rounded-none" />

      <section className="px-5 lg:px-25">
        <div className="relative grid gap-8 pb-10 lg:grid-cols-[1fr_360px]">
          <div className="pt-8">
            {/* Title */}
            <BoneLine line="h-7" bar="h-5" width="w-2/3 sm:w-1/2" tone="base" />

            {/* Category + rating */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Bone className="h-7 w-28" tone="soft" rounded="rounded-md" />
              <Bone className="h-[30px] w-24" tone="soft" rounded="rounded-md" />
            </div>

            {/* Enrolled / modules / lessons (these sit in the pricing card on lg+) */}
            <div className="block pt-4 lg:hidden">
              <div className="flex flex-wrap items-center gap-2">
                {STAT_CHIPS.map((chip) => (
                  <Bone key={chip} className="h-9 w-[104px]" tone="soft" rounded="rounded-md" />
                ))}
              </div>
            </div>

            {/* Save + Share */}
            <div className="mt-4 flex items-center gap-2">
              <Bone className="h-[34px] w-[76px]" tone="soft" rounded="rounded-lg" />
              <Bone className="h-[34px] w-[88px]" tone="soft" rounded="rounded-lg" />
            </div>

            {/* Likes + shares */}
            <div className="mt-4 flex items-center gap-4">
              <Bone className="h-5 w-12" tone="soft" />
              <Bone className="h-5 w-12" tone="soft" />
            </div>

            {/* Expiry */}
            <div className="mt-4 flex items-center gap-1">
              <Bone className="h-5 w-5 shrink-0" tone="soft" rounded="rounded-full" />
              <Bone className="h-4 w-44" tone="soft" />
            </div>

            {/* Tutor */}
            <div className="mt-4 flex items-center gap-2">
              <Bone className="h-6 w-6 shrink-0" rounded="rounded-full" />
              <Bone className="h-4 w-28" tone="soft" />
            </div>

            {/* CTAs (below lg) */}
            <div className="lg:hidden">
              <div className="flex w-full flex-col gap-4 pt-4 sm:w-1/2">
                <Bone className="h-12 w-full" tone="soft" rounded="rounded-xl" />
                <Bone className="h-12 w-full" rounded="rounded-xl" />
              </div>
            </div>
          </div>

          {/* Pricing card, pulled up over the hero like the real one */}
          <div className="relative hidden lg:block">
            <div className="absolute -top-36 right-0 w-[340px]">
              <Card className="rounded-2xl bg-white px-6 shadow-2xl ring-1 ring-gray-100 md:min-w-sm">
                <div className="flex w-full flex-col items-start gap-6">
                  <BoneLine line="h-7" bar="h-5" width="w-24" tone="base" />
                  <Bone className="h-12 w-full" rounded="rounded-xl" />
                  <Bone className="h-12 w-full" tone="soft" rounded="rounded-xl" />

                  <div className="w-full border-t border-[#E7E7E7] pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {STAT_CHIPS.map((chip) => (
                        <Bone key={chip} className="h-9 w-[92px]" tone="soft" rounded="rounded-2xl" />
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Details: tabs + overview, Reviews card on lg+ */}
        <section className="mb-20 w-full">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex w-full justify-start border-b border-gray-200">
                <div className="border-b-2 border-gray-200 px-4 py-2">
                  <Bone className="h-5 w-16" />
                </div>
                <div className="px-4 py-2">
                  <Bone className="h-5 w-24" tone="soft" />
                </div>
                <div className="px-4 py-2 lg:hidden">
                  <Bone className="h-5 w-14" tone="soft" />
                </div>
              </div>

              <div className="mb-4 mt-4">
                {DESCRIPTION_LINES.map((width, index) => (
                  <BoneLine key={index} line="h-7" bar="h-4" width={width} />
                ))}
              </div>

              <h4 className="mb-4 mt-6 text-base font-semibold">What you will learn</h4>
              <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {LEARN_ITEMS.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <Bone className="h-5 w-5 shrink-0" rounded="rounded-full" />
                    <BoneLine line="h-5" bar="h-3.5" width="w-full" className="flex-1" />
                  </div>
                ))}
              </div>
            </div>

            <aside className="hidden lg:col-span-5 lg:block">
              <div className="rounded-xl border border-[#F1F1F1] bg-white p-4 shadow-sm">
                <h5 className="mb-3 text-lg font-semibold text-black">Reviews</h5>
                <div className="rounded-lg border border-[#F3F3F3] bg-white p-4">
                  <div className="flex items-center gap-2">
                    <Bone className="h-5 w-5 shrink-0" rounded="rounded-full" />
                    <Bone className="h-4 w-16" />
                  </div>
                  <BoneLine line="h-5" bar="h-3.5" width="w-48" className="mt-3" />
                  <BoneLine line="h-5" bar="h-3.5" width="w-full" className="mt-2" />
                </div>
              </div>
            </aside>
          </div>
        </section>
      </section>
    </section>
  );
}
