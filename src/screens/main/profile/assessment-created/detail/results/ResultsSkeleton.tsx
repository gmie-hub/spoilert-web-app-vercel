import Bone, { BoneLine } from "@spt/components/skeleton";

const ROWS = [0, 1, 2, 3, 4, 5, 6];

// Mirrors the Results tab: the search and its two buttons, the table header,
// seven rows of 72px, and the pagination under a rule.
const ResultsSkeleton = () => (
  <div role="status" aria-busy="true" aria-label="Loading results">
    <div className="flex items-center justify-between gap-4">
      <Bone
        className="h-12 w-full max-w-[476px]"
        tone="soft"
        rounded="rounded-xl"
      />

      <div className="flex shrink-0 gap-3 sm:gap-6">
        <Bone className="h-12 w-[120px]" tone="soft" rounded="rounded-xl" />
        <Bone className="h-12 w-[120px]" tone="soft" rounded="rounded-xl" />
      </div>
    </div>

    <div className="mt-4 overflow-hidden">
      <Bone className="h-11 w-full" tone="soft" rounded="rounded-none" />

      {ROWS.map((row) => (
        <div
          key={row}
          className="flex h-[72px] items-center gap-6 border-b border-gray-lightest px-2.5"
        >
          <Bone className="h-4 w-5 shrink-0" tone="soft" />
          <BoneLine line="h-6" bar="h-4" width="w-32" className="shrink-0" />
          <BoneLine line="h-6" bar="h-4" width="w-44" className="shrink-0" />
          <div className="hidden flex-1 items-center gap-6 md:flex">
            <Bone className="h-4 w-24" tone="soft" />
            <Bone className="h-4 w-12" tone="soft" />
            <Bone className="h-4 w-36" tone="soft" />
            <Bone className="h-6 w-20" tone="soft" rounded="rounded-md" />
            <Bone className="h-10 w-[101px]" tone="soft" rounded="rounded-lg" />
          </div>
        </div>
      ))}
    </div>

    <div className="mt-6 flex items-center justify-between border-t border-gray-lightest px-6 pt-3.5">
      <Bone className="h-[38px] w-[100px]" tone="soft" rounded="rounded-lg" />
      <Bone className="hidden h-10 w-64 sm:block" tone="soft" rounded="rounded-full" />
      <Bone className="h-[38px] w-[80px]" tone="soft" rounded="rounded-lg" />
    </div>
  </div>
);

export default ResultsSkeleton;
