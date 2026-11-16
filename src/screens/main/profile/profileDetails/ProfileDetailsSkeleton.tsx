"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

// A ProfileLabelValue: label (text-[14px], mb-2) over value (text-[16px]).
const Field = ({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) => (
  <div className={className}>
    <BoneLine line="h-[21px]" bar="h-3.5" width={label} className="mb-2" />
    <BoneLine line="h-6" bar="h-4" width={value} tone="base" />
  </div>
);

// Mirrors ProfileDetailsSection: heading + Edit button, then the Personal and
// Tutor information blocks. Headings are real text.
export default function ProfileDetailsSkeleton() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-busy="true"
      aria-label="Loading profile details"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[18px] font-semibold text-[#212529]">
          Profile Details
        </h2>
        <Bone className="h-9 w-[140px]" rounded="rounded-xl" />
      </div>

      <div className="space-y-4">
        <h3 className="text-[16px] uppercase tracking-wider text-[#666869]">
          Personal Information
        </h3>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Field label="w-20" value="w-28" />
          <Field label="w-20" value="w-28" />
          <Field label="w-20" value="w-32" />
        </div>

        <Field label="w-24" value="w-48" className="border-t border-[#EFEFEF] pt-6" />
        <Field label="w-28" value="w-64" className="border-t border-[#EFEFEF] pt-6" />
      </div>

      <div className="space-y-4 border-t border-[#EFEFEF] pt-6">
        <h3 className="text-[16px] uppercase tracking-wider text-[#666869]">
          Tutor Information
        </h3>

        <Field label="w-28" value="w-44" />

        <div className="border-t border-[#EFEFEF] pt-6">
          <BoneLine line="h-[21px]" bar="h-3.5" width="w-8" className="mb-2" />
          <BoneLine line="h-[22.75px]" bar="h-3.5" width="w-full" />
          <BoneLine line="h-[22.75px]" bar="h-3.5" width="w-2/3" />
        </div>

        <Field label="w-20" value="w-56" className="border-t border-gray-100 pt-4" />
      </div>
    </div>
  );
}
