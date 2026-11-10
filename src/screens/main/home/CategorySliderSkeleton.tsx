"use client";

import Bone from "@spt/components/skeleton";

const CARDS = [0, 1, 2, 3, 4];

// Mirrors the category cards in SpoilByCategory's slider: same sizes, with the
// icon + name + count block bottom-left.
export default function CategorySliderSkeleton() {
  return (
    <div
      className="flex gap-4 overflow-hidden px-2"
      role="status"
      aria-busy="true"
      aria-label="Loading categories"
    >
      {CARDS.map((card) => (
        <div
          key={card}
          className="relative h-36 w-56 flex-shrink-0 overflow-hidden rounded-2xl sm:h-40 sm:w-60 md:h-44 md:w-64 lg:w-72"
        >
          <Bone className="h-full w-full" rounded="rounded-none" />

          <div className="absolute bottom-3 left-3">
            <div className="mb-1 flex items-center gap-2">
              <Bone className="h-6 w-6" tone="tint" rounded="rounded-full" />
              <Bone className="h-3.5 w-24" tone="tint" />
            </div>
            <Bone className="h-3 w-16" tone="tint" />
          </div>
        </div>
      ))}
    </div>
  );
}
