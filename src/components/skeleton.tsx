import React from "react";

const TONES = {
  base: "bg-gray-200",
  soft: "bg-gray-100",
  // On tinted or coloured cards.
  tint: "bg-black/5",
};

interface BoneProps {
  className?: string;
  tone?: keyof typeof TONES;
  rounded?: string;
}

// Grey placeholder block shared by every skeleton loader. Build a skeleton from
// the real component's own paddings, gaps and heights so the page doesn't jump
// when data lands. Tone and radius are props, not extra classes, so they never
// clash with a default.
export const Bone = ({
  className = "",
  tone = "base",
  rounded = "rounded",
}: BoneProps) => (
  <div
    aria-hidden="true"
    className={`animate-pulse ${TONES[tone]} ${rounded} ${className}`}
  />
);

interface BoneLineProps {
  /** Height class of the real text line, e.g. "h-5" for text-sm. */
  line?: string;
  /** Height class of the bar drawn inside that line. */
  bar?: string;
  width?: string;
  tone?: keyof typeof TONES;
  className?: string;
}

// One line of text. The row is as tall as the real line (its line-height), the
// bar slightly shorter, so a wrapped paragraph keeps its real rhythm.
export const BoneLine = ({
  line = "h-5",
  bar = "h-3.5",
  width = "w-full",
  tone = "soft",
  className = "",
}: BoneLineProps) => (
  <div className={`flex items-center ${line} ${className}`}>
    <Bone className={`${bar} ${width}`} tone={tone} />
  </div>
);

export default Bone;
