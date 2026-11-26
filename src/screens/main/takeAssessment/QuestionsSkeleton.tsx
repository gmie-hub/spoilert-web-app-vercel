import Bone, { BoneLine } from "@spt/components/skeleton";

const NAVIGATOR_BUTTONS = Array.from({ length: 20 }, (_, index) => index);

// Mirrors the questions page: the question card with its heading, the timer, the
// question and its options, and the navigator beside it (under it on a phone).
const QuestionsSkeleton = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading questions"
    className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-10"
  >
    <div className="rounded-2xl bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-10">
      <div className="border-b border-gray-lightest pb-4">
        <BoneLine line="h-8" bar="h-5" width="w-3/4" tone="base" />
        <BoneLine line="h-[18px]" bar="h-3" width="w-32" className="mt-1" />
      </div>

      <Bone className="mt-6 h-[102px] w-full" tone="soft" rounded="rounded-xl" />
      <Bone className="mt-6 h-[60px] w-full" tone="soft" rounded="rounded-xl" />

      <div className="mt-6 flex flex-col gap-3 sm:gap-6">
        {[0, 1, 2, 3].map((option) => (
          <Bone
            key={option}
            className="h-12 w-full"
            tone="soft"
            rounded="rounded-xl"
          />
        ))}
      </div>

      <Bone className="mt-8 h-12 w-full sm:mt-10" rounded="rounded-xl" />
    </div>

    <div className="rounded-2xl bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-6">
      <h2 className="text-lg font-semibold text-black">Question Navigator</h2>

      <BoneLine line="h-5" bar="h-3.5" width="w-3/4" className="mt-4" />

      <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-4">
        {NAVIGATOR_BUTTONS.map((button) => (
          <Bone key={button} className="h-11" tone="soft" rounded="rounded-lg" />
        ))}
      </div>
    </div>
  </div>
);

export default QuestionsSkeleton;
