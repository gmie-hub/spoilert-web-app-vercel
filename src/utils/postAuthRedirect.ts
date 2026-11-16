// Where to send someone once they have signed in or signed up. An assessment
// link takes a signed-out learner to the auth pages first, and this carries them
// back. Sign-up goes on through email verification before the login, so the
// destination is kept for the tab rather than passed along page to page.

const KEY = "spoilert-post-auth-redirect";

/** Only a path inside this site is a safe place to send someone. */
export const isInternalPath = (value: unknown): value is string =>
  typeof value === "string" &&
  value.startsWith("/") &&
  !value.startsWith("//") &&
  !value.includes("\\");

export const rememberPostAuthRedirect = (path: string) => {
  try {
    window.sessionStorage.setItem(KEY, path);
  } catch {
    // Storage can be blocked; the learner just lands on the home page instead.
  }
};

/** Reads the saved destination and forgets it. */
export const takePostAuthRedirect = (): string | null => {
  try {
    const path = window.sessionStorage.getItem(KEY);

    window.sessionStorage.removeItem(KEY);

    return isInternalPath(path) ? path : null;
  } catch {
    return null;
  }
};

/** The auth page's address, carrying the way back and the invited email. */
export const authHref = (
  page: "/auth/signin" | "/auth/signup",
  { next, email }: { next?: string; email?: string | null },
) => {
  const params = new URLSearchParams();

  if (next) params.set("next", next);
  if (email) params.set("email", email);

  const query = params.toString();

  return query ? `${page}?${query}` : page;
};
