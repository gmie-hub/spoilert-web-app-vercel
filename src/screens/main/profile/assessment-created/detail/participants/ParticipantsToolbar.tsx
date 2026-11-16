import Button from "@spt/components/button";
import {
  FileUploadIcon,
  PlusCircleIcon,
} from "@spt/screens/main/assessmentPortal/icons";

import SearchField from "../../SearchField";

import {
  DateFilter,
  StatusFilter,
  type StatusFilterValue,
} from "./ParticipantFilters";

interface ParticipantsToolbarProps {
  search: string;
  onSearch: (value: string) => void;
  date: string;
  onDate: (value: string) => void;
  status: StatusFilterValue;
  onStatus: (value: StatusFilterValue) => void;
  onAddManually: () => void;
  onUpload: () => void;
}

// Search and the two ways of adding people on one row, the filters under them.
const ParticipantsToolbar = ({
  search,
  onSearch,
  date,
  onDate,
  status,
  onStatus,
  onAddManually,
  onUpload,
}: ParticipantsToolbarProps) => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <SearchField
        value={search}
        onChange={onSearch}
        placeholder="Search for a participant…"
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
        <Button
          className="shrink-0 gap-2.5! px-4!"
          iconLeft={<PlusCircleIcon size={22} className="block" />}
          onClick={onAddManually}
        >
          Add Participant Manually
        </Button>

        <Button
          variant="outline"
          className="shrink-0 gap-2.5! px-4! py-[11px]!"
          iconLeft={<FileUploadIcon size={22} className="block" />}
          onClick={onUpload}
        >
          Upload CSV or Excel File
        </Button>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-4">
      <DateFilter value={date} onChange={onDate} />
      <StatusFilter value={status} onChange={onStatus} />
    </div>
  </div>
);

export default ParticipantsToolbar;
