import Bone, { BoneLine } from "@spt/components/skeleton";

const skeletonRows = [1, 2, 3];

// Mirrors MyLearningCard: same shell, padding, cover size, title / category chip /
// progress bar / action link rhythm. The page title and tabs are already real.
export const MyLearningLoadingState = () => (
  <div
    className="space-y-4 p-4 sm:p-6"
    role="status"
    aria-busy="true"
    aria-label="Loading your learnings"
  >
    {skeletonRows.map((row) => (
      <div
        key={row}
        className="rounded-[16px] border border-[#F0F2F4] bg-white p-3 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-4"
      >
        <div className="flex flex-col gap-4 sm:flex-row">
          {/* Cover */}
          <Bone
            className="h-[88px] w-full sm:w-[112px] sm:shrink-0"
            rounded="rounded-[14px]"
          />

          <div className="min-w-0 flex-1">
            {/* Title */}
            <BoneLine line="h-6" bar="h-4" width="w-1/2" tone="base" />

            {/* Category */}
            <Bone className="mt-2 h-6 w-24" tone="soft" rounded="rounded-full" />

            {/* Progress */}
            <div className="mt-4 flex h-4 items-center gap-2">
              <Bone className="h-[6px] flex-1" rounded="rounded-full" />
              <Bone className="h-3 w-8" tone="soft" />
            </div>

            {/* Continue Learning / certificate */}
            <BoneLine line="h-5" bar="h-3.5" width="w-36" tone="base" className="mt-3" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default MyLearningLoadingState;
