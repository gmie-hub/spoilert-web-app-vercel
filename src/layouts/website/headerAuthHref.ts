import {
  ASSESSMENT_INVITATION_PATH,
  ASSESSMENT_PAGE_PATH,
} from "@spt/screens/main/home/assessments/paths";
import { authHref } from "@spt/utils/postAuthRedirect";

// An assessment's page, and a private one's invitation (the same page).
const RETURN_TO_PAGES = [ASSESSMENT_PAGE_PATH, ASSESSMENT_INVITATION_PATH];

/**
 * Where the header's Login / Sign Up buttons go. On an assessment's page they
 * bring the learner back to it afterwards, with its whole address (the link's
 * `?token=` included); everywhere else they go to the plain page, as before.
 *
 * The address is read when the button is pressed rather than through
 * `useSearchParams`, which would need a Suspense boundary around the header.
 */
export const headerAuthHref = (page: "/auth/signin" | "/auth/signup") => {
  if (typeof window === "undefined") return page;

  const { pathname, search } = window.location;
  if (!RETURN_TO_PAGES.includes(pathname)) return page;

  return authHref(page, { next: `${pathname}${search}` });
};
