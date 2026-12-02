import { isAxiosError } from "axios";

/** The usual envelope of the assessment endpoints. */
export interface ApiResponse {
  status?: boolean;
  message?: string;
  error?: string;
  data?: unknown;
}

/**
 * What the API says when it's meant for the creator (a 4xx such as a field it
 * refused); null for a server fault or a dropped connection, whose wording
 * isn't for them.
 */
export const apiMessageOf = (error: unknown): string | null => {
  if (!isAxiosError(error)) return null;

  const status = error.response?.status ?? 0;
  if (status < 400 || status >= 500 || status === 405) return null;

  const body = error.response?.data as {
    error?: unknown;
    message?: unknown;
    errors?: Record<string, unknown>;
  };

  // Laravel's validation errors: the first message of the first field.
  const firstFieldError = Object.values(body?.errors ?? {})
    .flat()
    .find((value): value is string => typeof value === "string");

  return (
    [firstFieldError, body?.error, body?.message].find(
      (value): value is string =>
        typeof value === "string" && value.trim() !== "",
    ) ?? null
  );
};

/** A failure the API reports in a 200 body; null when it went through. */
export const failureIn = (data: ApiResponse | undefined) =>
  data?.status === false ? data.error || data.message || null : null;

/** The API's ids are numbers. */
export const toApiId = (id: string) => (/^\d+$/.test(id) ? Number(id) : id);
