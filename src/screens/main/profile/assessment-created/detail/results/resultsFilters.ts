import type { AssessmentResult } from "../../types";

export type DatePreset =
  | "today"
  | "yesterday"
  | "this-week"
  | "this-month"
  | "last-7-days"
  | "last-30-days"
  | "custom";

export type ScoreRange = "all" | "80-plus" | "50-79" | "below-50";

export type ResultSort = "score-desc" | "score-asc" | "name-asc";

export interface ResultFilters {
  /** Null for any date. */
  date: DatePreset | null;
  /** yyyy-mm-dd; only used when `date` is "custom", and either may be empty. */
  from: string;
  to: string;
  score: ScoreRange;
  /** Null keeps the order the results came in. */
  sort: ResultSort | null;
}

export const NO_FILTERS: ResultFilters = {
  date: null,
  from: "",
  to: "",
  score: "all",
  sort: null,
};

export const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "this-week", label: "This Week" },
  { value: "this-month", label: "This Month" },
  { value: "last-7-days", label: "Last 7 Days" },
  { value: "last-30-days", label: "Last 30 Days" },
  { value: "custom", label: "Custom" },
];

export const SCORE_RANGES: { value: ScoreRange; label: string }[] = [
  { value: "all", label: "All" },
  { value: "80-plus", label: "80%+" },
  { value: "50-79", label: "50-79%" },
  { value: "below-50", label: "Below 50%" },
];

export const SORT_OPTIONS: { value: ResultSort; label: string }[] = [
  { value: "score-desc", label: "Score (High to Low)" },
  { value: "score-asc", label: "Score (Low to High)" },
  { value: "name-asc", label: "Name (A-Z)" },
];

/** How many of the choices are set, for the badge on the Filter button. */
export const countActiveFilters = (filters: ResultFilters) =>
  [
    filters.date !== null,
    filters.score !== "all",
    filters.sort !== null,
  ].filter(Boolean).length;

export const percentageOf = (result: AssessmentResult) =>
  result.outOf > 0 ? (result.score / result.outOf) * 100 : 0;

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const daysBefore = (date: Date, days: number) => {
  const start = startOfDay(date);
  start.setDate(start.getDate() - days);

  return start;
};

// A yyyy-mm-dd from a date input is the start of that day in local time.
const parseInputDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day);
};

/**
 * The span of time a date choice stands for: from the start, up to but not
 * including the end. A null side is open.
 */
export const dateWindow = (
  filters: ResultFilters,
  now: Date,
): { start: Date | null; end: Date | null } | null => {
  const today = startOfDay(now);

  switch (filters.date) {
    case "today":
      return { start: today, end: null };
    case "yesterday":
      return { start: daysBefore(now, 1), end: today };
    case "this-week": {
      // Weeks start on Monday.
      const sinceMonday = (today.getDay() + 6) % 7;

      return { start: daysBefore(now, sinceMonday), end: null };
    }
    case "this-month":
      return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: null };
    case "last-7-days":
      return { start: daysBefore(now, 6), end: null };
    case "last-30-days":
      return { start: daysBefore(now, 29), end: null };
    case "custom": {
      if (!filters.from && !filters.to) return null;

      const end = filters.to ? parseInputDate(filters.to) : null;
      end?.setDate(end.getDate() + 1);

      return {
        start: filters.from ? parseInputDate(filters.from) : null,
        end,
      };
    }
    default:
      return null;
  }
};

const inScoreRange = (percentage: number, range: ScoreRange) => {
  switch (range) {
    case "80-plus":
      return percentage >= 80;
    case "50-79":
      return percentage >= 50 && percentage < 80;
    case "below-50":
      return percentage < 50;
    default:
      return true;
  }
};

/** The results that match the search and the filters, in the chosen order. */
export const applyResultFilters = (
  results: AssessmentResult[],
  search: string,
  filters: ResultFilters,
  now: Date = new Date(),
): AssessmentResult[] => {
  const term = search.trim().toLowerCase();
  const window = dateWindow(filters, now);

  const matching = results.filter((result) => {
    if (
      term &&
      !result.name.toLowerCase().includes(term) &&
      !result.email.toLowerCase().includes(term)
    ) {
      return false;
    }

    if (window) {
      const taken = new Date(result.takenAt).getTime();

      if (window.start && taken < window.start.getTime()) return false;
      if (window.end && taken >= window.end.getTime()) return false;
    }

    return inScoreRange(percentageOf(result), filters.score);
  });

  switch (filters.sort) {
    case "score-desc":
      return [...matching].sort((a, b) => percentageOf(b) - percentageOf(a));
    case "score-asc":
      return [...matching].sort((a, b) => percentageOf(a) - percentageOf(b));
    case "name-asc":
      return [...matching].sort((a, b) => a.name.localeCompare(b.name));
    default:
      return matching;
  }
};
