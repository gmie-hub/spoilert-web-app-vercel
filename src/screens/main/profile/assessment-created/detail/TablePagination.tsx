import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

// Every page when there are few; otherwise the first and last three with a gap
// between (1 2 3 … 8 9 10), or the current page and its neighbours when the
// reader is in the middle (1 … 5 6 7 … 10).
const pageList = (current: number, total: number): (number | "…")[] => {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  if (current <= 3 || current >= total - 2) {
    return [1, 2, 3, "…", total - 2, total - 1, total];
  }

  return [1, "…", current - 1, current, current + 1, "…", total];
};

const EDGE_BUTTON =
  "flex h-[38px] items-center gap-2 rounded-lg border border-gray-lightest bg-white px-3.5 text-sm font-medium text-gray-darkest shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition-colors hover:border-gray-light disabled:cursor-not-allowed disabled:opacity-40";

interface TablePaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const TablePagination = ({
  page,
  totalPages,
  onChange,
}: TablePaginationProps) => {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-6 flex items-center justify-between gap-3 border-t border-gray-lightest px-6 pt-3.5"
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={EDGE_BUTTON}
      >
        <FiArrowLeft aria-hidden="true" className="size-5" />
        Previous
      </button>

      {/* On a narrow screen the row of numbers is too wide, so it just says
          where the reader is. */}
      <p className="text-sm text-gray sm:hidden">
        Page {page} of {totalPages}
      </p>

      <ul className="hidden items-center gap-0.5 sm:flex">
        {pageList(page, totalPages).map((entry, index) => (
          <li key={`${entry}-${index}`}>
            {entry === "…" ? (
              <span className="flex h-10 w-10 items-center justify-center text-sm text-gray-light">
                …
              </span>
            ) : (
              <button
                type="button"
                aria-label={`Page ${entry}`}
                aria-current={entry === page ? "page" : undefined}
                onClick={() => onChange(entry)}
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm transition-colors ${
                  entry === page
                    ? "bg-blue-lightest font-medium text-blue"
                    : "text-gray hover:bg-gray-faint"
                }`}
              >
                {entry}
              </button>
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={EDGE_BUTTON}
      >
        Next
        <FiArrowRight aria-hidden="true" className="size-5" />
      </button>
    </nav>
  );
};

export default TablePagination;
