// The API answers any call that needs a signed-in user — no token, or one that
// has expired — with:
//   {"error":"Authenticated, please login","status":false,"data":null}
// The pattern is loose on purpose so "Unauthenticated, please login" and small
// punctuation/spacing differences are recognised too.
const AUTH_REQUIRED_PATTERN = /authenticated,?\s*please\s*log\s*in/i;

export const isAuthRequiredBody = (body: unknown): boolean => {
  if (!body || typeof body !== "object") return false;

  const { error, message } = body as { error?: unknown; message?: unknown };

  return [error, message].some(
    (value) => typeof value === "string" && AUTH_REQUIRED_PATTERN.test(value),
  );
};

// Pages that are part of signing in or signing up. A login modal on top of
// them would be redundant — and some (e.g. institution onboarding) authenticate
// with a link token rather than a login, so the message would be misleading.
const PUBLIC_AUTH_PREFIXES = [
  "/auth/",
  "/institution/login",
  "/institution/signup",
  "/institution/forgot-password",
  "/institution/verify-code",
  "/institution/reset-password",
  "/institution/onboarding",
];

export const isPublicAuthPath = (pathname: string | null | undefined) =>
  !!pathname &&
  PUBLIC_AUTH_PREFIXES.some(
    (prefix) => pathname === prefix.replace(/\/$/, "") || pathname.startsWith(prefix),
  );
