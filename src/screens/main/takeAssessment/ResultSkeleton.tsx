import Bone from "@spt/components/skeleton";

// Mirrors the result card: the message, the score panel, the three detail rows
// and the button.
const ResultSkeleton = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading your result"
    className="mx-auto w-full max-w-[717px] rounded-2xl bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-10"
  >
    <h1 className="text-center text-2xl font-semibold text-black">
      Assessment Submitted!
    </h1>
    <p className="mt-2 text-center text-base text-gray">
      Your assessment has been completed successfully.
    </p>

    <div className="mt-6 rounded-xl border border-gray-lightest p-3">
      <Bone className="h-[130px] w-full" tone="soft" rounded="rounded-lg" />

      <div className="mt-3 flex flex-col gap-2">
        {[0, 1, 2].map((row) => (
          <Bone
            key={row}
            className="h-[42px] w-full"
            tone="soft"
            rounded="rounded-lg"
          />
        ))}
      </div>
    </div>

    <Bone className="mt-6 h-12 w-full sm:mt-8" rounded="rounded-xl" />
  </div>
);

export default ResultSkeleton;
