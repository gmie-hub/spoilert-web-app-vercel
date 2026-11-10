"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

const QUESTION_TILES = [0, 1, 2, 3, 4];
const OPTION_ROWS = [
  { id: "a", width: "w-2/3" },
  { id: "b", width: "w-1/2" },
  { id: "c", width: "w-3/5" },
  { id: "d", width: "w-1/2" },
];

// Mirrors QuizView: numbered question tiles, "Question x of y" + timer, the
// prompt, bordered answer options and the Next button. The title is real.
export const QuizLoadingState = ({ title }: { title: string }) => (
  <div
    className="mx-auto mt-10 max-w-[650px]"
    role="status"
    aria-busy="true"
    aria-label="Loading quiz questions"
  >
    <h1 className="text-lg font-semibold text-black sm:text-xl">{title}</h1>

    <div className="mt-6 rounded-[20px] border border-[#E8E8E8] bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-8">
      {/* Question tiles */}
      <div className="flex flex-wrap gap-3">
        {QUESTION_TILES.map((tile) => (
          // Light-teal like the unvisited tiles, not the grey Bone tones.
          <div
            key={tile}
            aria-hidden="true"
            className="h-11 w-11 animate-pulse rounded-xl bg-[#D8EEF6]"
          />
        ))}
      </div>

      {/* Question x of y + timer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <BoneLine line="h-[22.5px]" bar="h-4" width="w-28" />
        <div className="flex items-center gap-2">
          <Bone className="h-[22px] w-[22px]" rounded="rounded-full" />
          <Bone className="h-4 w-12" />
        </div>
      </div>

      {/* Prompt */}
      <div className="mt-5 rounded-2xl bg-[#DFF1F7] px-4 py-5">
        <BoneLine line="h-[25.5px]" bar="h-4" width="w-5/6" tone="tint" />
      </div>

      {/* Options */}
      <div className="mt-6 space-y-4">
        {OPTION_ROWS.map((option) => (
          <div
            key={option.id}
            className="flex w-full items-center gap-3 rounded-2xl border border-[#E7E7E7] bg-white px-4 py-4"
          >
            <Bone className="h-5 w-5 shrink-0" rounded="rounded-full" />
            <Bone className={`h-4 ${option.width}`} tone="soft" />
          </div>
        ))}
      </div>

      {/* Next */}
      <Bone className="mt-7 h-12 w-full" rounded="rounded-xl" />
    </div>
  </div>
);
