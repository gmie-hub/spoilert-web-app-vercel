import Image from "next/image";

import { initialsOf } from "./format";

import type { PublicAssessment } from "./types";

// The tutor who made an assessment: their photo (or initials) and name. Renders
// nothing when the tutor isn't known, so the row it sits in keeps its height
// from the parent.
const Creator = ({ creator }: { creator: PublicAssessment["creator"] }) => {
  if (!creator) return null;

  return (
    <>
      <span
        aria-hidden="true"
        className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D6DEF8] text-[10px] font-semibold text-[#0B5368]"
      >
        {creator.avatar ? (
          <Image src={creator.avatar} alt="" fill unoptimized className="object-cover" />
        ) : (
          initialsOf(creator.name)
        )}
      </span>
      <span className="truncate text-xs leading-[18px] text-gray underline underline-offset-2">
        {creator.name}
      </span>
    </>
  );
};

export default Creator;
