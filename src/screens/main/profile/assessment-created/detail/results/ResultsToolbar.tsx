import { LuListFilter } from "react-icons/lu";

import { ExportIcon } from "@spt/screens/main/assessmentPortal/icons";

import SearchField from "../../SearchField";

const BUTTON =
  "flex h-12 w-[120px] shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-lightest bg-white text-base text-gray transition-colors hover:border-gray-darkest";

interface ResultsToolbarProps {
  search: string;
  onSearch: (value: string) => void;
  /** How many filters are set; shown on the Filter button when above zero. */
  activeFilters: number;
  onFilter: () => void;
  onExport: () => void;
}

const ResultsToolbar = ({
  search,
  onSearch,
  activeFilters,
  onFilter,
  onExport,
}: ResultsToolbarProps) => (
  <div className="flex items-center justify-between gap-4">
    <SearchField
      value={search}
      onChange={onSearch}
      placeholder="Search for a participant…"
    />

    <div className="flex shrink-0 items-center gap-3 sm:gap-6">
      <button type="button" onClick={onFilter} className={BUTTON}>
        <LuListFilter aria-hidden="true" className="size-5" />
        Filter
        {activeFilters > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue px-1 text-xs font-medium text-white">
            {activeFilters}
          </span>
        )}
      </button>

      <button type="button" onClick={onExport} className={BUTTON}>
        <ExportIcon size={20} />
        Export
      </button>
    </div>
  </div>
);

export default ResultsToolbar;
