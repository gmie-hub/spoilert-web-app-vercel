const pad = (value: number) => String(value).padStart(2, "0");

/** ISO → "12-06-2026". */
export const formatNumericDate = (iso: string) => {
  const date = new Date(iso);

  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
};

/** Seconds → "48:29", or "1:05:09" once it runs past an hour. */
export const formatClock = (totalSeconds: number) => {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds % 60)}`
    : `${pad(minutes)}:${pad(seconds % 60)}`;
};

/** The score as a whole percentage; null when there was nothing to score. */
export const percentOf = (score: number, outOf: number) =>
  outOf > 0 ? Math.round((score / outOf) * 100) : null;

/**
 * "Enter your matric number": the label's words in lower case, keeping any that
 * are an acronym ("Employee ID" → "employee ID").
 */
export const placeholderFor = (label: string) =>
  `Enter your ${label
    .trim()
    .split(/\s+/)
    .map((word) => (word === word.toUpperCase() ? word : word.toLowerCase()))
    .join(" ")}`;
