"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

// Thread placeholders: left = the other person, right = me. Sizes vary so it
// reads as a conversation.
const BUBBLES = [
  { id: "a", mine: false, width: "w-[55%] sm:w-[40%]", height: "h-14" },
  { id: "b", mine: true, width: "w-[45%] sm:w-[32%]", height: "h-10" },
  { id: "c", mine: false, width: "w-[65%] sm:w-[50%]", height: "h-20" },
  { id: "d", mine: true, width: "w-[50%] sm:w-[36%]", height: "h-12" },
];

interface Props {
  /** The ⋮ menu some screens put at the end of the header. */
  withMenu?: boolean;
}

/**
 * Header, thread and composer placeholders for ChatPanel. Render it inside the
 * same bordered, fixed-height, `flex flex-col overflow-hidden` shell ChatPanel
 * sits in, so the panel keeps its size when the real thing lands.
 */
export function ChatPanelSkeleton({ withMenu = false }: Props) {
  return (
    <>
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E9EEF2] bg-white px-3 py-3 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <Bone className="h-11 w-11 shrink-0" rounded="rounded-full" />
          <div className="min-w-0">
            <BoneLine line="h-5" bar="h-3.5" width="w-32" tone="base" />
            <BoneLine line="h-4" bar="h-3" width="w-20" />
          </div>
        </div>
        {withMenu ? (
          <Bone className="h-[34px] w-[34px] shrink-0" tone="soft" rounded="rounded-full" />
        ) : null}
      </div>

      {/* Thread, pinned to the bottom like the real one */}
      <div className="flex flex-1 flex-col justify-end gap-5 overflow-hidden px-3 py-3 sm:px-5 sm:py-4">
        {BUBBLES.map((bubble) =>
          bubble.mine ? (
            <div key={bubble.id} className="flex justify-end">
              {/* Light teal like my real bubbles, not the grey Bone tones */}
              <div
                aria-hidden="true"
                className={`animate-pulse rounded-2xl rounded-br-sm bg-[#D8EEF6] ${bubble.width} ${bubble.height}`}
              />
            </div>
          ) : (
            <div key={bubble.id} className="flex items-end gap-2">
              <Bone className="hidden h-8 w-8 shrink-0 sm:block" rounded="rounded-full" />
              <Bone
                className={`${bubble.width} ${bubble.height}`}
                rounded="rounded-2xl rounded-bl-sm"
              />
            </div>
          ),
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-[#E9EEF2] px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex items-center gap-1.5 rounded-xl bg-[#F5F6F8] px-2.5 py-2 sm:gap-2 sm:px-3 sm:py-2.5">
          <Bone className="h-5 w-5 shrink-0" rounded="rounded-full" />
          <Bone className="h-4 w-40 flex-1" />
          <Bone className="h-[18px] w-[18px] shrink-0" />
          <Bone className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" rounded="rounded-full" />
        </div>
      </div>
    </>
  );
}
