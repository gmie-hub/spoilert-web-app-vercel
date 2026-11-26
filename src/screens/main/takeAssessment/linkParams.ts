/** One query value, trimmed; null when it's missing, blank or repeated. */
export const readParam = (value: string | string[] | undefined) =>
  typeof value === "string" && value.trim() ? value.trim() : null;
