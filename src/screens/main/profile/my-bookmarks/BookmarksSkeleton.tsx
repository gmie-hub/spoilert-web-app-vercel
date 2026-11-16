"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

const CARDS = [0, 1, 2, 3];

// Mirrors BookmarkCard: cover, title + remove button, price, author. Sits in the
// same 2-up grid as the real list.
export default function BookmarksSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-6 sm:grid-cols-2"
      role="status"
      aria-busy="true"
      aria-label="Loading bookmarks"
    >
      {CARDS.map((card) => (
        <div
          key={card}
          className="flex min-h-[120px] items-center gap-4 rounded-[12px] border border-[#F6F4F0] bg-white p-4 shadow-sm"
        >
          <Bone className="h-28 w-28 shrink-0" rounded="rounded-xl" />

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <BoneLine line="h-[22px]" bar="h-4" width="w-3/4" tone="base" />
              <Bone className="h-8 w-8 shrink-0" tone="soft" rounded="rounded-lg" />
            </div>

            <BoneLine line="h-6" bar="h-4" width="w-16" className="mt-2" />

            <div className="mt-2 flex h-[21px] items-center gap-2">
              <Bone className="h-5 w-5 shrink-0" tone="soft" rounded="rounded-full" />
              <Bone className="h-3.5 w-28" tone="soft" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
