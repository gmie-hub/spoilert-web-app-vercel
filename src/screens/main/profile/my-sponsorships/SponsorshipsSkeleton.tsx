"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

const CARDS = [0, 1, 2, 3];
const CODE_ROWS = [0, 1, 2, 3];

// Mirrors MySponsorshipsPage: the real heading and intro, then SponsorshipCards
// (cover, two-line title, amount + status, codes used).
export function SponsorshipsSkeleton() {
  return (
    <div
      className="flex flex-col"
      role="status"
      aria-busy="true"
      aria-label="Loading sponsorships"
    >
      <div>
        <h2 className="text-[18px] font-semibold text-[#212529]">My Sponsorships</h2>
        <p className="mt-4 text-[16px] text-[#495057]">
          View and manage all your sponsorships.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {CARDS.map((card) => (
          <div
            key={card}
            className="flex w-full items-start gap-3 rounded-[12px] border border-[#EEF3F6] bg-white p-4 shadow-sm"
          >
            <Bone
              className="h-[115px] w-[117px] shrink-0 sm:h-[80px] sm:w-[80px]"
              rounded="rounded-[16px]"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
              {/* Title reserves two lines, like the other cards */}
              <div>
                <BoneLine line="h-[22px]" bar="h-4" width="w-full" tone="base" />
                <BoneLine line="h-[22px]" bar="h-4" width="w-2/3" tone="base" />
              </div>
              <BoneLine line="h-6" bar="h-4" width="w-40" />
              <BoneLine line="h-[21px]" bar="h-3.5" width="w-36" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const LabelValue = ({ label, value, className = "" }: { label: string; value: string; className?: string }) => (
  <div className={className}>
    <BoneLine line="h-[21px]" bar="h-3.5" width={label} />
    <BoneLine line="h-6" bar="h-4" width={value} tone="base" className="mt-0.5" />
  </div>
);

// Mirrors SponsorshipDetailPage: back, heading, the details block and the codes list.
export function SponsorshipDetailSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      role="status"
      aria-busy="true"
      aria-label="Loading sponsorship details"
    >
      <Bone className="h-5 w-14" />

      <h2 className="text-[18px] font-semibold text-[#212529]">Sponsorship Details</h2>

      <div className="rounded-xl">
        <div className="px-5 py-4">
          <LabelValue label="w-20" value="w-2/3" />
        </div>

        <div className="border-t border-[#EFEFEF] px-5 py-4">
          <div className="grid grid-cols-3 gap-4">
            <LabelValue label="w-20" value="w-24" />
            <LabelValue label="w-28" value="w-8" />
            <LabelValue label="w-20" value="w-8" />
          </div>
        </div>

        <div className="border-t border-[#EFEFEF] px-5 py-4">
          <div className="grid grid-cols-3 gap-4">
            <LabelValue label="w-24" value="w-20" className="col-start-1" />
            <LabelValue label="w-28" value="w-24" className="col-start-3" />
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-1 text-[18px] font-semibold text-[#212529]">Codes</h3>
        <div className="divide-y divide-[#EEF3F6] rounded-xl border border-[#EEF3F6] px-5">
          {CODE_ROWS.map((row) => (
            <div key={row} className="flex items-start justify-between gap-4 py-4">
              <BoneLine line="h-6" bar="h-4" width="w-56" />
              <Bone className="h-9 w-24 shrink-0" tone="soft" rounded="rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
