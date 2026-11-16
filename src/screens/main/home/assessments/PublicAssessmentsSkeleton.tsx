import Bone, { BoneLine } from "@spt/components/skeleton";

// Mirrors PublicAssessmentCard: a two-line title, the questions line, the
// expiry, the tutor, and the footer under a rule.
const CardSkeleton = () => (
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

interface PublicAssessmentsSkeletonProps {
  /** How many cards to draw; the home section shows six, the page shows nine. */
  count?: number;
}

const PublicAssessmentsSkeleton = ({
  count = 9,
}: PublicAssessmentsSkeletonProps) => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading assessments"
    className="grid auto-rows-fr grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
  >
    {Array.from({ length: count }, (_, index) => (
      <CardSkeleton key={index} />
    ))}
  </div>
);

export default PublicAssessmentsSkeleton;
