import type { ReactNode } from "react";

import { StatusBadge } from "../badges";
import Countdown from "../Countdown";
import { formatCreatedAt } from "../format";

import type { AssessmentDetail } from "../types";

const Cell = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <p className="text-base leading-6 text-gray">{label}</p>
    <div className="mt-2 text-xl font-semibold leading-7 text-black">
      {children}
    </div>
  </div>
);

// When it was made and where it stands. A scheduled assessment adds a second
// row: when it goes live and how long that is from now.
const InfoBar = ({ assessment }: { assessment: AssessmentDetail }) => {
  const { createdAt, status, scheduledFor } = assessment;

  return (
    <div className="rounded-xl border border-gray-lightest bg-[#FAFAFA] px-6">
      <div className="grid grid-cols-1 gap-4 py-3 sm:grid-cols-2">
        <Cell label="Date & Time Created">{formatCreatedAt(createdAt)}</Cell>

        <Cell label="Status">
          <StatusBadge status={status} large />
        </Cell>
      </div>

      {status === "scheduled" && scheduledFor && (
        <div className="grid grid-cols-1 gap-4 border-t border-gray-lightest py-3 sm:grid-cols-2">
          <Cell label="Premiere Date & Time">
            {formatCreatedAt(scheduledFor)}
          </Cell>

          <Cell label="Time Left">
            <Countdown target={scheduledFor} />
          </Cell>
        </div>
      )}
    </div>
  );
};

export default InfoBar;
