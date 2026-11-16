import { getOverviewFields } from "@spt/screens/main/assessmentPortal/overviewFields";

import { assessmentTypeLabel } from "../typeLabel";

import SectionCard from "./SectionCard";

import type { AssessmentDetail } from "../types";

// The type first, then what the create flow asked for that type, in the order
// it asked. Anything left blank (an optional department) is left out.
const AssessmentDetailsGrid = ({
  assessment,
}: {
  assessment: AssessmentDetail;
}) => {
  const rows = [
    { label: "Assessment Type", value: assessmentTypeLabel(assessment.type) },
    ...getOverviewFields(assessment.type).map((field) => ({
      label: field.detailLabel ?? field.label,
      value: (assessment.details[field.key] ?? "").trim(),
    })),
  ].filter((row) => row.value !== "");

  // Two columns on wider screens: the last row has no line under it.
  const lastRowStart = Math.floor((rows.length - 1) / 2) * 2;

  return (
    <SectionCard title="Assessment Details">
      <dl className="grid grid-cols-1 gap-x-4 rounded-xl border border-gray-lightest px-4 sm:grid-cols-2">
        {rows.map((row, index) => (
          <div
            key={row.label}
            className={`border-gray-lightest py-3 ${
              index < rows.length - 1 ? "border-b" : ""
            } ${index < lastRowStart ? "sm:border-b" : "sm:border-b-0"}`}
          >
            <dt className="text-sm leading-5 text-gray">{row.label}</dt>
            <dd className="mt-0.5 break-words text-base font-semibold leading-6 text-black">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
};

export default AssessmentDetailsGrid;
