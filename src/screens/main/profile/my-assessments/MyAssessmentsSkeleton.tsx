import Bone, { BoneLine } from "@spt/components/skeleton";
import type { AttemptStatus } from "@spt/screens/main/home/assessments/types";

const CARD_COUNT = 6;

// Mirrors PublicAssessmentCard (the Not Taken tab): a two-line title, the
// questions line, the expiry, the tutor, and the footer under a rule.
const NotTakenCardSkeleton = () => (
  <div className="flex h-full flex-col rounded-xl border border-gray-lightest bg-white p-4">
    <div className="min-h-12">
      <BoneLine line="h-6" bar="h-4" width="w-4/5" tone="base" />
      <BoneLine line="h-6" bar="h-4" width="w-1/2" tone="base" />
    </div>

    <BoneLine line="h-5" bar="h-3.5" width="w-40" className="mt-1" />
    <BoneLine line="h-[18px]" bar="h-3" width="w-48" className="mt-2" />

    <div className="mt-2 flex h-6 items-center gap-1.5">
      <Bone className="h-6 w-6 shrink-0" rounded="rounded-full" />
      <Bone className="h-3 w-28" tone="soft" />
    </div>

    <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-lightest pt-3">
      <Bone className="h-6 w-16" tone="soft" rounded="rounded-md" />
      <Bone className="h-3 w-28" tone="soft" />
      <Bone className="h-8 w-[95px] shrink-0" rounded="rounded-lg" />
    </div>
  </div>
);

// Mirrors CompletedAssessmentCard (the Completed tab): a two-line title, the
// score, the tutor, and the badge with the submitted date under a rule.
const CompletedCardSkeleton = () => (
  <div className="flex h-full flex-col rounded-xl border border-gray-lightest bg-white p-4">
    <div className="min-h-12">
      <BoneLine line="h-6" bar="h-4" width="w-4/5" tone="base" />
      <BoneLine line="h-6" bar="h-4" width="w-1/2" tone="base" />
    </div>

    <BoneLine line="h-5" bar="h-3.5" width="w-24" className="mt-1" />

    <div className="mt-2 flex h-6 items-center gap-1.5">
      <Bone className="h-6 w-6 shrink-0" rounded="rounded-full" />
      <Bone className="h-3 w-28" tone="soft" />
    </div>

    <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-lightest pt-3">
      <Bone className="h-6 w-[76px]" tone="soft" rounded="rounded-md" />
      <Bone className="h-3 w-40" tone="soft" />
    </div>
  </div>
);

interface MyAssessmentsSkeletonProps {
  tab: AttemptStatus;
}

// Only the card grid: the heading, tabs and search are static, so they stay on
// screen while the list loads.
const MyAssessmentsSkeleton = ({ tab }: MyAssessmentsSkeletonProps) => {
  const Card = tab === "taken" ? CompletedCardSkeleton : NotTakenCardSkeleton;

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading assessments"
      className="grid auto-rows-fr grid-cols-1 gap-6 lg:grid-cols-2"
    >
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <Card key={index} />
      ))}
    </div>
  );
};

export default MyAssessmentsSkeleton;
