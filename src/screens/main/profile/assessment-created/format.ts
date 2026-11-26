const pad = (value: number) => String(value).padStart(2, "0");

/** ISO → "August 10, 2026". */
export const formatCardDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

/** ISO → "30-08-2026 | 09:43 am". */
export const formatCreatedAt = (iso: string) => {
  const date = new Date(iso);
  const hours = date.getHours();

  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} | ${pad(
    hours % 12 || 12,
  )}:${pad(date.getMinutes())} ${hours >= 12 ? "pm" : "am"}`;
};

/** ISO → "22-08-26". */
export const formatShortDate = (iso: string) => {
  const date = new Date(iso);

  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${pad(date.getFullYear() % 100)}`;
};

/** ISO → the same day as yyyy-mm-dd in the viewer's timezone, as a date input holds it. */
export const toDateInputValue = (iso: string) => {
  const date = new Date(iso);

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** ISO → "10:02AM". */
export const formatTakenTime = (iso: string) =>
  new Date(iso)
    .toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    .replace(" ", "");

/** ISO → "22-08-26 | 10:18AM". */
export const formatTakenAt = (iso: string) =>
  `${formatShortDate(iso)} | ${formatTakenTime(iso)}`;

// September is written "Sept" on the result page, so the months aren't taken
// from the browser, which says "Sep".
const RESULT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
];

/** ISO → "Sept 1, 2026". */
export const formatResultDate = (iso: string) => {
  const date = new Date(iso);

  return `${RESULT_MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};

/**
 * A percentage to two decimal places, as the API gives it, and never rounded to
 * a whole number: 6.67 → "6.67", 80 → "80" (no "80.00").
 */
export const formatPercent = (value: number) =>
  String(Math.round(value * 100) / 100);

/** Seconds → "8m 32s", or "1h 5m 3s" when it ran past an hour. */
export const formatDuration = (totalSeconds: number) => {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return [
    hours > 0 ? `${hours}h` : "",
    hours > 0 || minutes > 0 ? `${minutes}m` : "",
    `${seconds % 60}s`,
  ]
    .filter(Boolean)
    .join(" ");
};

/** ISO → "10:02 AM". */
export const formatSubmittedTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

/** Milliseconds left → "2d:4h:50m:10s". Never counts below zero. */
export const formatCountdown = (milliseconds: number) => {
  const total = Math.max(0, Math.floor(milliseconds / 1000));

  return `${Math.floor(total / 86400)}d:${Math.floor((total % 86400) / 3600)}h:${Math.floor(
    (total % 3600) / 60,
  )}m:${total % 60}s`;
};
