"use client";

import type { ReactNode } from "react";

import Bone, { BoneLine } from "@spt/components/skeleton";

const CARDS = [0, 1, 2, 3];

// Mirrors PromotionCard in the My Promotions grid: cover, institution, title,
// price + category tag, time left.
export function PromotionsSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-6 md:grid-cols-2"
      role="status"
      aria-busy="true"
      aria-label="Loading promotions"
    >
      {CARDS.map((card) => (
        <div
          key={card}
          className="flex items-center gap-2 rounded-[12px] border border-[#F6F4F0] bg-white px-3 py-4"
        >
          <Bone className="h-24 w-24 shrink-0" rounded="rounded-[16px]" />

          <div className="min-w-0 flex-1">
            <BoneLine line="h-[21px]" bar="h-3.5" width="w-28" className="mb-1" />
            <BoneLine line="h-[22px]" bar="h-4" width="w-3/4" tone="base" />

            <div className="mt-1 flex h-6 items-center gap-5">
              <Bone className="h-4 w-20" tone="base" />
              <Bone className="h-[22px] w-16" tone="soft" rounded="rounded-[8px]" />
            </div>

            <BoneLine line="h-[18px]" bar="h-3" width="w-32" className="mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

const InfoField = ({ labelWidth, children }: { labelWidth: string; children: ReactNode }) => (
  <div>
    <BoneLine line="h-5" bar="h-3.5" width={labelWidth} className="mb-1" />
    {children}
  </div>
);

const TextValue = ({ width }: { width: string }) => (
  <BoneLine line="h-[22.5px]" bar="h-4" width={width} tone="base" />
);

// Mirrors the Overview tab of PromotionDetailsPage: cover and three rows of
// three label / value fields.
export function PromotionDetailsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading promotion details">
      <div className="mb-5">
        <Bone className="h-16 w-16" rounded="rounded-xl" />
      </div>

      <div className="grid grid-cols-1 gap-6 border-b border-[#E9EEF2] py-5 md:grid-cols-3">
        <InfoField labelWidth="w-20"><TextValue width="w-40" /></InfoField>
        <InfoField labelWidth="w-16"><TextValue width="w-24" /></InfoField>
        <InfoField labelWidth="w-20"><TextValue width="w-28" /></InfoField>
      </div>

      <div className="grid grid-cols-1 gap-6 border-b border-[#E9EEF2] py-5 md:grid-cols-3">
        <InfoField labelWidth="w-32"><TextValue width="w-28" /></InfoField>
        <InfoField labelWidth="w-32"><TextValue width="w-24" /></InfoField>
        <InfoField labelWidth="w-16"><TextValue width="w-36" /></InfoField>
      </div>

      <div className="grid grid-cols-1 gap-6 py-5 md:grid-cols-3">
        <InfoField labelWidth="w-20"><TextValue width="w-28" /></InfoField>
        <InfoField labelWidth="w-16"><TextValue width="w-28" /></InfoField>
        <InfoField labelWidth="w-14">
          <Bone className="h-7 w-20" tone="soft" rounded="rounded-full" />
        </InfoField>
      </div>
    </div>
  );
}
