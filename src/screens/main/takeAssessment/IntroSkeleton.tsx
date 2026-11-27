import Bone, { BoneLine } from "@spt/components/skeleton";

// Mirrors IntroCard: the heading and who it is for, the details and their
// chips, the description, the instructions box, and the two buttons.
const IntroSkeleton = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading assessment"
    className="mx-auto w-full max-w-[717px] rounded-2xl bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-10"
  >
    <div className="border-b border-gray-lightest pb-4">
      <BoneLine line="h-8" bar="h-5" width="w-3/4" tone="base" />
      <BoneLine line="h-[18px]" bar="h-3" width="w-32" className="mt-1" />
    </div>

    <section className="mt-5">
      <h2 className="text-base font-semibold text-black">Assessment Details</h2>

      <BoneLine line="h-5" bar="h-3.5" width="w-full" className="mt-2" />

      <div className="mt-3 flex flex-wrap gap-2">
        <Bone className="h-8 w-28" tone="soft" rounded="rounded-full" />
        <Bone className="h-8 w-24" tone="soft" rounded="rounded-full" />
        <Bone className="h-8 w-28" tone="soft" rounded="rounded-full" />
        <Bone className="h-8 w-32" tone="soft" rounded="rounded-full" />
        <Bone className="h-8 w-36" tone="soft" rounded="rounded-full" />
      </div>

      <div className="mt-2 flex items-center gap-1.5">
        <Bone className="h-6 w-6 shrink-0" rounded="rounded-full" />
        <Bone className="h-3 w-28" tone="soft" />
      </div>
    </section>

    <section className="mt-6">
      <h2 className="text-base font-semibold text-black">Description</h2>

      <div className="mt-2">
        <BoneLine line="h-6" bar="h-3.5" width="w-full" />
        <BoneLine line="h-6" bar="h-3.5" width="w-2/3" />
      </div>
    </section>

    <Bone className="mt-5 h-[84px] w-full" tone="soft" rounded="rounded-xl" />

    <div className="mt-8 flex flex-col gap-4">
      <Bone className="h-12 w-full" rounded="rounded-xl" />
      <Bone className="h-12 w-full" tone="soft" rounded="rounded-xl" />
    </div>
  </div>
);

export default IntroSkeleton;
