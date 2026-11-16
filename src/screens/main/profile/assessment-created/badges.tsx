import type { AssessmentType } from "@spt/screens/main/assessmentPortal/content";

import { assessmentTypeLabel } from "./typeLabel";

import type { AssessmentStatus } from "./types";

const STATUS_STYLES: Record<AssessmentStatus, { label: string; tone: string }> =
  {
    active: {
      label: "Active",
      tone: "border-green/30 bg-green-light text-green",
    },
    scheduled: {
      label: "Scheduled",
      tone: "border-blue-light bg-blue-cool text-blue",
    },
    expired: {
      label: "Expired",
      tone: "border-red/30 bg-red/10 text-red",
    },
    draft: {
      label: "Draft",
      tone: "border-gray-lightest bg-gray-faint text-gray-darker",
    },
  };

interface StatusBadgeProps {
  status: AssessmentStatus;
  /** The larger badge used on the assessment's own page. */
  large?: boolean;
}

// Every badge is the same width, so a list of them lines up whatever the word.
export const StatusBadge = ({ status, large = false }: StatusBadgeProps) => (
  <span
    className={`inline-flex items-center justify-center rounded border text-xs font-medium ${
      STATUS_STYLES[status].tone
    } ${large ? "h-[30px] w-[85px]" : "h-5 w-[69px]"}`}
  >
    {STATUS_STYLES[status].label}
  </span>
);

export const TypeChip = ({ type }: { type: AssessmentType }) => (
  <span className="inline-block rounded-md bg-blue-lightest px-2 py-0.5 text-xs font-medium leading-4 text-blue">
    {assessmentTypeLabel(type)}
  </span>
);
