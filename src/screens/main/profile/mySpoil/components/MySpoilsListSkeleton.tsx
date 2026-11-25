"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

import type { MySpoilTabId } from "../../types";

// Mirrors the compact card MySpoilsCard draws on the Published tab.
const PublishedCardSkeleton = () => (
  <div className="rounded-[18px] border border-[#F1F4F7] bg-white p-3 shadow-[0_16px_44px_rgba(11,83,104,0.08)]">
    <div className="flex gap-3">
      <Bone className="h-[100px] w-[86px] shrink-0" rounded="rounded-[14px]" />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <BoneLine line="h-[16.5px]" bar="h-2.5" width="w-1/3" />
            {/* Title reserves two lines (text-sm leading-6) */}
            <div className="mt-1">
              <BoneLine line="h-6" bar="h-3.5" width="w-full" tone="base" />
              <BoneLine line="h-6" bar="h-3.5" width="w-2/3" tone="base" />
            </div>
          </div>
          <Bone className="h-7 w-7 shrink-0" tone="soft" rounded="rounded-full" />
        </div>

        <BoneLine line="h-6" bar="h-4" width="w-20" className="mt-2" />

        <div className="mt-2 flex flex-wrap gap-2">
          <Bone className="h-[23px] w-14" tone="soft" rounded="rounded-full" />
          <Bone className="h-[23px] w-20" tone="soft" rounded="rounded-full" />
          <Bone className="h-[23px] w-16" tone="soft" rounded="rounded-full" />
        </div>

        <div className="mt-3 flex h-4 items-center gap-3">
          <Bone className="h-3 w-8" tone="soft" />
          <Bone className="h-3 w-8" tone="soft" />
          <Bone className="h-3 w-8" tone="soft" />
        </div>
      </div>
    </div>
  </div>
);

// Mirrors the Drafts card: wide cover, title, "Scheduled for", status + change
// date buttons, Edit + Publish.
const DraftCardSkeleton = () => (
  <div className="rounded-[22px] border border-[#F1F4F7] bg-white p-4 shadow-[0_16px_44px_rgba(11,83,104,0.08)] sm:p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <Bone className="h-[160px] w-full shrink-0 sm:h-[178px] sm:w-[176px]" rounded="rounded-[22px]" />

      <div className="min-w-0 flex-1">
        <BoneLine line="h-5" bar="h-4" width="w-3/4" tone="base" />
        <BoneLine line="h-5" bar="h-3.5" width="w-48" className="mt-1.5" />

        <div className="mt-3 flex flex-wrap gap-2">
          <Bone className="h-9 w-24" tone="soft" rounded="rounded-[12px]" />
          <Bone className="h-10 w-40" tone="soft" rounded="rounded-[12px]" />
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Bone className="h-[48px] w-36" rounded="rounded-[14px]" />
          <Bone className="h-[48px] w-32" tone="soft" rounded="rounded-[14px]" />
        </div>
      </div>
    </div>
  </div>
);

// Mirrors UnpublishedSpoilCard: cover, title, price, category chip, Republish / View.
const UnpublishedCardSkeleton = () => (
  <div className="rounded-[24px] border border-[#F4EEE5] bg-white p-6 shadow-[0_18px_44px_rgba(196,167,119,0.12)] sm:p-7">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <Bone className="h-[162px] w-full shrink-0 sm:w-[160px]" rounded="rounded-[20px]" />

      <div className="min-w-0 flex-1">
        {/* Title reserves two lines (text-[22px] leading-[1.35]) */}
        <BoneLine line="h-[30px]" bar="h-5" width="w-full" tone="base" />
        <BoneLine line="h-[30px]" bar="h-5" width="w-2/3" tone="base" />

        <BoneLine line="h-7" bar="h-5" width="w-24" className="mt-2" />

        <div className="mt-4 flex flex-wrap gap-3">
          <Bone className="h-11 w-28" tone="soft" rounded="rounded-[14px]" />
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-nowrap">
          <Bone className="h-12 w-full sm:w-[132px]" rounded="rounded-[14px]" />
          <Bone className="h-12 w-full sm:w-[120px]" tone="soft" rounded="rounded-[14px]" />
        </div>
      </div>
    </div>
  </div>
);

interface Props {
  activeTab: MySpoilTabId;
  /** The same grid classes the real results use for this tab. */
  layoutClass: string;
  /** Number of placeholder cards; defaults to a first page's worth. */
  count?: number;
  label?: string;
  className?: string;
}

// The results grid of My Spoylz while it loads (or loads its next page). The
// heading, tabs and search bar above it are real, so only this region is a
// placeholder.
export default function MySpoilsListSkeleton({
  activeTab,
  layoutClass,
  count: countProp,
  label = "Loading your Spoylz",
  className = "",
}: Props) {
  const isPublished = activeTab === "published";
  const count = countProp ?? (isPublished ? 4 : 2);
  const Card =
    activeTab === "drafts"
      ? DraftCardSkeleton
      : activeTab === "unpublished"
        ? UnpublishedCardSkeleton
        : PublishedCardSkeleton;

  return (
    <div
      className={`grid gap-5 ${layoutClass} ${className}`}
      role="status"
      aria-busy="true"
      aria-label={label}
    >
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} />
      ))}
    </div>
  );
}
