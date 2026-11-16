const pad = (value: number) => String(value).padStart(2, "0");

/** yyyy-mm-dd (a date input's value) → dd-mm-yyyy. */
export const formatDate = (iso: string) => {
  const [year, month, day] = iso.split("-");

  return year && month && day ? `${day}-${month}-${year}` : iso;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// 1st, 2nd, 3rd, 4th… and 11th, 12th, 13th, which don't follow the pattern.
const ordinal = (day: number) => {
  if (day % 100 >= 11 && day % 100 <= 13) return `${day}th`;

  return `${day}${["th", "st", "nd", "rd"][day % 10] ?? "th"}`;
};

/** yyyy-mm-dd → "5th September 2026". */
export const formatLongDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);

  if (!year || !month || !day || !MONTHS[month - 1]) return iso;

  return `${ordinal(day)} ${MONTHS[month - 1]} ${year}`;
};

// HH:mm in 24 hours (a time input's value) → "10:00" and "AM" or "PM".
const toTwelveHour = (value: string) => {
  const [hours, minutes] = value.split(":").map(Number);

  // isFinite also rejects a missing minute, which an empty value leaves undefined.
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;

  return {
    clock: `${pad(hours % 12 || 12)}:${pad(minutes)}`,
    period: hours >= 12 ? "PM" : "AM",
  };
};

/** HH:mm in 24 hours (a time input's value) → hh:mmAM or hh:mmPM. */
export const formatTime = (value: string) => {
  const time = toTwelveHour(value);

  return time ? `${time.clock}${time.period}` : value;
};

/** HH:mm in 24 hours → "10:00 AM", for reading in a sentence. */
export const formatTimeInSentence = (value: string) => {
  const time = toTwelveHour(value);

  return time ? `${time.clock} ${time.period}` : value;
};

/** Today's date in the browser's timezone, as yyyy-mm-dd. */
export const todayIso = () => {
  const now = new Date();

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};
