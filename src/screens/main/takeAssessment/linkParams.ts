/** One query value, trimmed; null when it's missing, blank or repeated. */
export const readParam = (value: string | string[] | undefined) =>
  typeof value === "string" && value.trim() ? value.trim() : null;

/**
 * The link's token. A login token's "|" can still read "%7C" after Next.js
 * decodes the query (a link encoded twice), and the API rejects "1438%7C…".
 * Tokens have no "%" of their own, so decoding once more is safe.
 */
export const readTokenParam = (value: string | string[] | undefined) => {
  const token = readParam(value);
  if (!token) return null;

  try {
    return decodeURIComponent(token);
  } catch {
    return token;
  }
};
