"use client";

import { useEffect, useRef, useState } from "react";

import { createPortal } from "react-dom";
import toast from "react-hot-toast";

import Button from "@spt/components/button";
import { formatDate } from "@spt/screens/main/assessmentPortal/formatters";
import { PickerInput } from "@spt/screens/main/assessmentPortal/formControls";
import { CalendarIcon, CloseIcon } from "@spt/screens/main/assessmentPortal/icons";

import {
  DATE_PRESETS,
  NO_FILTERS,
  type ResultFilters,
  SCORE_RANGES,
  SORT_OPTIONS,
} from "./resultsFilters";

interface ResultsFilterDrawerProps {
  /** What is applied to the list now; the drawer starts from it. */
  filters: ResultFilters;
  onApply: (filters: ResultFilters) => void;
  /** Clears every filter and sort at once. */
  onReset: () => void;
  onClose: () => void;
}

const Chip = ({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={`h-8 rounded-lg border px-3 text-sm transition-colors ${
      selected
        ? "border-blue bg-blue font-medium text-white"
        : "border-gray-lightest bg-[#F8F8F8] text-gray hover:border-gray-light"
    }`}
  >
    {label}
  </button>
);

// The panel that slides in from the right to narrow down and order the
// results. Choices are only applied with "Apply Filters", so the list doesn't
// change under the reader while they are still choosing.
const ResultsFilterDrawer = ({
  filters,
  onApply,
  onReset,
  onClose,
}: ResultsFilterDrawerProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<ResultFilters>(filters);

  // Keep the page behind from scrolling, and hand focus to the drawer, then
  // back to whatever opened it.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      opener?.focus?.();
    };
  }, []);

  const handleApply = () => {
    if (
      draft.date === "custom" &&
      draft.from &&
      draft.to &&
      draft.from > draft.to
    ) {
      toast.error("The start date must come before the end date.", {
        id: "results-filter",
      });
      return;
    }

    onApply(draft);
  };

  const handleReset = () => {
    setDraft(NO_FILTERS);
    onReset();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-black/30"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="results-filter-title"
        tabIndex={-1}
        className="flex h-full w-full max-w-[450px] flex-col overflow-y-auto bg-white px-6 py-6 outline-none sm:px-7"
      >
        <div className="flex items-center justify-between gap-4 border-b border-gray-lightest pb-4">
          <h2
            id="results-filter-title"
            className="text-lg font-semibold leading-7 text-black"
          >
            Filter Results
          </h2>

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-black transition-opacity hover:opacity-70"
          >
            <CloseIcon size={24} />
          </button>
        </div>

        <section className="mt-5">
          <h3 className="text-sm leading-5 text-gray">Date Taken</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {DATE_PRESETS.map((preset) => (
              <Chip
                key={preset.value}
                label={preset.label}
                selected={draft.date === preset.value}
                // Choosing the one that is already chosen takes it back.
                onClick={() =>
                  setDraft({
                    ...draft,
                    date: draft.date === preset.value ? null : preset.value,
                  })
                }
              />
            ))}
          </div>

          {draft.date === "custom" && (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <PickerInput
                id="results-from"
                type="date"
                value={draft.from}
                display={formatDate(draft.from)}
                placeholder="From"
                icon={CalendarIcon}
                max={draft.to || undefined}
                onChange={(from) => setDraft({ ...draft, from })}
              />
              <PickerInput
                id="results-to"
                type="date"
                value={draft.to}
                display={formatDate(draft.to)}
                placeholder="To"
                icon={CalendarIcon}
                min={draft.from || undefined}
                onChange={(to) => setDraft({ ...draft, to })}
              />
            </div>
          )}
        </section>

        <section className="mt-6">
          <h3 className="text-sm leading-5 text-gray">Score Range</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {SCORE_RANGES.map((range) => (
              <Chip
                key={range.value}
                label={range.label}
                selected={draft.score === range.value}
                onClick={() => setDraft({ ...draft, score: range.value })}
              />
            ))}
          </div>
        </section>

        <fieldset className="mt-6">
          <legend className="text-sm leading-5 text-gray">Sort By</legend>

          <div className="mt-2 flex flex-col">
            {SORT_OPTIONS.map((option) => {
              const selected = draft.sort === option.value;

              return (
                <label
                  key={option.value}
                  className="flex h-10 cursor-pointer items-center justify-between gap-3"
                >
                  <input
                    type="radio"
                    name="results-sort"
                    checked={selected}
                    onChange={() => setDraft({ ...draft, sort: option.value })}
                    className="peer sr-only"
                  />
                  <span className="text-base font-semibold text-gray-darkest">
                    {option.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] peer-focus-visible:ring-2 peer-focus-visible:ring-blue/40 ${
                      selected ? "border-blue" : "border-gray-darkest"
                    }`}
                  >
                    {selected && (
                      <span className="h-2.5 w-2.5 rounded-full bg-blue" />
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 flex flex-col gap-3">
          <Button className="w-full" onClick={handleApply}>
            Apply Filters
          </Button>

          <Button
            variant="outline"
            className="w-full py-[11px]!"
            onClick={handleReset}
          >
            Reset
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ResultsFilterDrawer;
