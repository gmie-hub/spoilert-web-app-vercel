import type { ReactNode } from "react";

import Bone, { BoneLine } from "@spt/components/skeleton";

const PanelSkeleton = ({ children }: { children: ReactNode }) => (
  <div className="rounded-xl bg-white p-4 shadow-[0_4px_24px_rgba(0,0,0,0.05)]">
    <BoneLine line="h-7" bar="h-5" width="w-40" tone="base" />
    <div className="mt-3">{children}</div>
  </div>
);

// Mirrors an assessment's page: the title and type, the tabs, the info bar,
// four counts, then the panels under them.
const AssessmentDetailSkeleton = () => (
  <div role="status" aria-busy="true" aria-label="Loading assessment">
    <BoneLine line="h-9" bar="h-6" width="w-2/3 max-w-[420px]" tone="base" />
    <Bone className="mt-3 h-5 w-24" tone="soft" rounded="rounded-md" />

    <div className="mt-6 flex border-b border-gray-lightest">
      {[0, 1, 2, 3].map((tab) => (
        <div
          key={tab}
          className="flex h-10 w-[163px] shrink-0 items-center justify-center"
        >
          <Bone className="h-4 w-16" tone="soft" />
        </div>
      ))}
    </div>

    <div className="mt-6 flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Bone className="h-[90px] w-full" tone="soft" rounded="rounded-xl" />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((stat) => (
            <Bone
              key={stat}
              className="h-[138px]"
              tone="soft"
              rounded="rounded-xl"
            />
          ))}
        </div>
      </div>

      <PanelSkeleton>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Bone className="h-[99px]" tone="soft" rounded="rounded-xl" />
          <Bone className="h-[99px]" tone="soft" rounded="rounded-xl" />
        </div>
      </PanelSkeleton>

      <PanelSkeleton>
        <Bone className="h-[300px] w-full" tone="soft" rounded="rounded-xl" />
      </PanelSkeleton>
    </div>
  </div>
);

export default AssessmentDetailSkeleton;
