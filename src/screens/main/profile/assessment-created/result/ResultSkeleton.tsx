import Bone, { BoneLine } from "@spt/components/skeleton";

// Mirrors the result page: the title, the person and their score ring, the
// boxes of facts, and the first few questions.
const ResultSkeleton = () => (
  <div role="status" aria-busy="true" aria-label="Loading result">
    <BoneLine line="h-9" bar="h-6" width="w-40" tone="base" />

    <div className="mt-6 rounded-xl bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-lightest p-7">
        <div className="flex items-center gap-5">
          <Bone className="h-[50px] w-[50px] shrink-0" rounded="rounded-full" />
          <div>
            <BoneLine line="h-8" bar="h-6" width="w-44" tone="base" />
            <BoneLine line="h-6" bar="h-4" width="w-52" />
          </div>
        </div>
        <Bone className="h-20 w-20 shrink-0" tone="soft" rounded="rounded-full" />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3, 4, 5].map((box) => (
          <Bone
            key={box}
            className="h-[78px]"
            tone="soft"
            rounded="rounded-lg"
          />
        ))}
      </div>

      <BoneLine
        line="h-7"
        bar="h-5"
        width="w-44"
        tone="base"
        className="mt-8"
      />

      <div className="mt-3 flex flex-col gap-4">
        {[0, 1, 2].map((question) => (
          <div
            key={question}
            className="rounded-xl border border-gray-lightest p-4"
          >
            <div className="flex items-center justify-between">
              <BoneLine line="h-5" bar="h-3.5" width="w-24" />
              <Bone className="h-5 w-16" tone="soft" rounded="rounded-md" />
            </div>
            <BoneLine line="h-6" bar="h-4" width="w-2/3" tone="base" className="mt-2" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default ResultSkeleton;
