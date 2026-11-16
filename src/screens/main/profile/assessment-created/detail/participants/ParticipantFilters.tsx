"use client";

import { useEffect, useRef, useState } from "react";

import { formatDate } from "@spt/screens/main/assessmentPortal/formatters";
import {
  CalendarIcon,
  ChevronDownIcon,
  CloseIcon,
} from "@spt/screens/main/assessmentPortal/icons";

import type { ParticipantStatus } from "../../types";

export type StatusFilterValue = "all" | ParticipantStatus;

const FILTER_BUTTON =
  "flex h-12 items-center gap-2 rounded-xl border border-gray-lightest bg-white px-4 text-base text-gray transition-colors hover:border-gray-darkest";

interface DateFilterProps {
  /** yyyy-mm-dd, or empty for any date. */
  value: string;
  onChange: (value: string) => void;
}

// Opens the browser's own date picker; the native input stays invisible under
// the button and only supplies the picker and the value.
export const DateFilter = ({ value, onChange }: DateFilterProps) => {
  const nativeRef = useRef<HTMLInputElement>(null);

  const openPicker = () => {
    const native = nativeRef.current;
    if (!native) return;

    try {
      native.showPicker();
    } catch {
      native.focus();
    }
  };

  return (
    <div className="flex items-center gap-1">
      <div className="relative">
        <button type="button" onClick={openPicker} className={FILTER_BUTTON}>
          <CalendarIcon size={20} className="shrink-0" />
          {value ? formatDate(value) : "Date Added"}
        </button>

        <input
          ref={nativeRef}
          type="date"
          value={value}
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => onChange(event.target.value)}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
      </div>

      {value && (
        <button
          type="button"
          aria-label="Clear the date filter"
          onClick={() => onChange("")}
          className="flex h-8 w-8 items-center justify-center rounded-full text-gray-darkest transition-colors hover:bg-gray-faint"
        >
          <CloseIcon size={16} />
        </button>
      )}
    </div>
  );
};

const STATUS_OPTIONS: { value: StatusFilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "not-started", label: "Not Started" },
];

interface StatusFilterProps {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
}

export const StatusFilter = ({ value, onChange }: StatusFilterProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);

  const chosen = STATUS_OPTIONS.find((option) => option.value === value);

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={FILTER_BUTTON}
      >
        {value === "all" ? "Status" : chosen?.label}
        <ChevronDownIcon
          size={20}
          className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-full z-10 mt-1 min-w-[170px] rounded-xl border border-gray-lightest bg-white p-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        >
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className={`flex h-10 w-full items-center rounded-lg px-3 text-left text-sm transition-colors hover:bg-blue-lightest ${
                option.value === value ? "font-medium text-blue" : "text-black"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
