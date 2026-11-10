"use client";

import Bone from "@spt/components/skeleton";

// Stands in for <Breadcrumbs />: Back | Homepage / Spoil Overview / current page.
export const BreadcrumbsSkeleton = () => (
  <div className="flex flex-wrap items-center gap-3 text-sm text-[#D9D9D9]">
    <Bone className="h-5 w-16" />
    <span className="h-5 w-px bg-[#D9D9D9]" />
    <Bone className="h-4 w-20" tone="soft" />
    <span>/</span>
    <Bone className="h-4 w-28" tone="soft" />
    <span>/</span>
    <Bone className="h-4 w-24" tone="soft" />
  </div>
);
