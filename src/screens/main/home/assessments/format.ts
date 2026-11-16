const pad = (value: number) => String(value).padStart(2, "0");

/** ISO → "Expires 23-09-2026 | 3:00PM". */
export const formatExpiry = (iso: string) => {
  const date = new Date(iso);
  const hours = date.getHours();

  return `Expires ${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} | ${
    hours % 12 || 12
  }:${pad(date.getMinutes())}${hours >= 12 ? "PM" : "AM"}`;
};

/** "Ogunsola Omorinsola" → "OO", for the circle that stands in for a photo. */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
