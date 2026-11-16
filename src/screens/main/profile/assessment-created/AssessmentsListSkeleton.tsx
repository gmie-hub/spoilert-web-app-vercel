import Bone, { BoneLine } from "@spt/components/skeleton";

const CARDS = [0, 1, 2, 3, 4, 5];

// Mirrors AssessmentCard: a two-line title with its badge and chevron, the type
// chip, organisation, question line and the footer under a rule.
const CardSkeleton = () => (
  <div className="flex h-full flex-col rounded-xl border border-gray-lightest bg-white p-4">
    <div className="flex items-start gap-2">
      <div className="min-h-12 min-w-0 flex-1">
        <BoneLine line="h-6" bar="h-4" width="w-4/5" tone="base" />
        <BoneLine line="h-6" bar="h-4" width="w-1/2" tone="base" />
      </div>
      <Bone className="mt-0.5 h-5 w-[69px] shrink-0" rounded="rounded" />
      <Bone className="mt-0.5 h-5 w-5 shrink-0" tone="soft" />
    </div>

    <Bone className="mt-2 h-5 w-28" tone="soft" rounded="rounded-md" />
    <BoneLine line="h-[18px]" bar="h-3" width="w-24" className="mt-1" />
    <BoneLine line="h-5" bar="h-3.5" width="w-40" className="mt-1.5" />

    <div className="mt-auto flex min-h-[35px] items-end gap-3 border-t border-gray-lightest pt-3.5">
      <Bone className="h-4 w-28" tone="soft" />
      <Bone className="h-4 w-32" tone="soft" />
    </div>
  </div>
);

// Everything under the page title while the list loads: the tab row, the
// search and filter row, and a grid of cards.
const AssessmentsListSkeleton = () => (
  <div role="status" aria-busy="true" aria-label="Loading assessments">
    <div className="flex border-b border-gray-lightest">
      {[0, 1, 2, 3].map((tab) => (
        <div
          key={tab}
          className="flex h-10 w-[163px] shrink-0 items-center justify-center"
        >
          <Bone className="h-4 w-16" tone="soft" />
        </div>
      ))}
    </div>

    <div className="mt-6 flex items-center justify-between gap-4">
      <Bone
        className="h-12 w-full max-w-[476px]"
        tone="soft"
        rounded="rounded-xl"
      />
      <Bone className="h-12 w-[120px] shrink-0" tone="soft" rounded="rounded-xl" />
    </div>

    <div className="mt-6 grid auto-rows-fr grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {CARDS.map((card) => (
        <CardSkeleton key={card} />
      ))}
    </div>
  </div>
);

export default AssessmentsListSkeleton;
