const pad = (value: number) => String(value).padStart(2, "0");

/** ISO → "12-06-2026". */
export const formatNumericDate = (iso: string) => {
  const date = new Date(iso);

  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
};

/** ISO → { day: "September 15, 2026", time: "9:00AM" }: a premiere, an expiry. */
export const formatDayAndTime = (iso: string) => {
  const date = new Date(iso);
  const hours = date.getHours();
  const month = date.toLocaleString("en-US", { month: "long" });

  return {
    day: `${month} ${date.getDate()}, ${date.getFullYear()}`,
    time: `${hours % 12 || 12}:${pad(date.getMinutes())}${hours >= 12 ? "PM" : "AM"}`,
  };
};

/** Seconds → the days, hours, minutes and seconds a countdown shows. */
export const splitCountdown = (totalSeconds: number) => {
  const seconds = Math.max(0, Math.floor(totalSeconds));

  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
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

/**
 * The score as a percentage, unrounded (`formatPercent` shows it); null when
 * there was nothing to score.
 */
export const percentOf = (score: number, outOf: number) =>
  outOf > 0 ? (score / outOf) * 100 : null;

/**
 * "Enter your matric number": the label's words in lower case, keeping any that
 * are an acronym ("Employee ID" → "employee ID"). Where the label offers a
 * choice of words, the last one is used ("Current Grade/ Level" → "current
 * level").
 */
export const placeholderFor = (label: string) =>
  `Enter your ${label
    .trim()
    .replace(/\S+\s*\/\s*(?=\S)/g, "")
    .split(/\s+/)
    .map((word) => (word === word.toUpperCase() ? word : word.toLowerCase()))
    .join(" ")}`;
