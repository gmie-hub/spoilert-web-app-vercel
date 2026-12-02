import type { ReactNode } from "react";

import { PencilIcon } from "./icons";

// The pieces the Review step is laid out from.

export interface ReviewItem {
  label: string;
  value: string;
  /** Instructions are set in bold, so they stand out from the description. */
  strong?: boolean;
}

export const EditButton = ({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="flex h-8 shrink-0 items-center gap-2 rounded-xl bg-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
  >
    <PencilIcon size={16} />
    {label}
  </button>
);

// A tinted box with a small label over its value and an edit button beside it.
export const SummaryBox = ({
  label,
  value,
  action,
}: {
  label: string;
  value: string;
  action: ReactNode;
}) => (
  <div className="flex items-end justify-between gap-3 rounded-xl bg-blue-lightest px-3 py-3">
    <div className="min-w-0">
      <p className="text-xs leading-[18px] text-gray">{label}</p>
      <p className="mt-2 text-base font-semibold leading-6 text-black">
        {value}
      </p>
    </div>

    {action}
  </div>
);

// The same tint as a heading above a block of rows.
export const SectionBar = ({
  title,
  action,
}: {
  title: string;
  action: ReactNode;
}) => (
  <div className="flex h-12 items-center justify-between gap-3 rounded-xl bg-blue-lightest px-3">
    <h3 className="text-base font-semibold text-blue">{title}</h3>
    {action}
  </div>
);

const ReviewField = ({ label, value, strong = false }: ReviewItem) => (
  <div className="min-w-0">
    <p className="text-xs leading-[18px] text-gray-light">{label}</p>
    <p
      className={`mt-3 whitespace-pre-line break-words text-base leading-6 text-black ${
        strong ? "font-semibold" : ""
      }`}
    >
      {value}
    </p>
  </div>
);

// One or two fields with a line under them. Two share the row, the first
// taking the wider column.
export const ReviewRow = ({ items }: { items: ReviewItem[] }) => (
  <div
    className={`border-b border-gray-lightest py-4 ${
      items.length > 1 ? "grid grid-cols-[3fr_2fr] gap-x-4" : ""
    }`}
  >
    {items.map((item) => (
      <ReviewField key={item.label} {...item} />
    ))}
  </div>
);
