import { PencilIcon, TrashIcon } from "@spt/screens/main/assessmentPortal/icons";

import { formatShortDate } from "../../format";
import ParticipantStatusPill from "../ParticipantStatusPill";

import type { AssessmentParticipant } from "../../types";

// One grid for the header and every row, so the columns line up. The table
// scrolls sideways on a screen too narrow for it.
const COLUMNS =
  "grid min-w-[860px] grid-cols-[64fr_321fr_334fr_220fr_171fr_130fr] items-center";

interface ParticipantsTableProps {
  participants: AssessmentParticipant[];
  /** The number the first row is given, so the count carries over pages. */
  firstNumber: number;
  onEdit: (participant: AssessmentParticipant) => void;
  onDelete: (participant: AssessmentParticipant) => void;
}

const ParticipantsTable = ({
  participants,
  firstNumber,
  onEdit,
  onDelete,
}: ParticipantsTableProps) => (
  <div className="overflow-x-auto">
    <div role="table" aria-label="Participants">
      <div
        role="row"
        className={`${COLUMNS} h-11 bg-[#F9F9F9] text-base font-medium text-black`}
      >
        <span role="columnheader" className="pl-2.5">
          S/N
        </span>
        <span role="columnheader">Name of Participants</span>
        <span role="columnheader">Email Address</span>
        <span role="columnheader">Date Added</span>
        <span role="columnheader">Status</span>
        <span role="columnheader">Action</span>
      </div>

      {participants.map((participant, index) => (
        <div
          key={participant.id}
          role="row"
          className={`${COLUMNS} h-[72px] border-b border-gray-lightest text-base text-gray`}
        >
          <span role="cell" className="pl-2.5">
            {firstNumber + index}
          </span>
          <span role="cell" className="truncate pr-4">
            {participant.name}
          </span>
          <span role="cell" className="truncate pr-4">
            {participant.email}
          </span>
          <span role="cell">{formatShortDate(participant.addedAt)}</span>

          <span role="cell">
            <ParticipantStatusPill status={participant.status} />
          </span>

          <span role="cell" className="flex items-center gap-6">
            <button
              type="button"
              aria-label={`Delete ${participant.name}`}
              onClick={() => onDelete(participant)}
              className="text-red transition-opacity hover:opacity-70"
            >
              <TrashIcon size={24} className="block" />
            </button>

            <button
              type="button"
              aria-label={`Edit ${participant.name}`}
              onClick={() => onEdit(participant)}
              className="text-gray-darkest transition-opacity hover:opacity-70"
            >
              <PencilIcon size={24} className="block" />
            </button>
          </span>
        </div>
      ))}
    </div>
  </div>
);

export default ParticipantsTable;
