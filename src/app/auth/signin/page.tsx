import SignIn from "@spt/screens/auth/signin";
import { isInternalPath } from "@spt/utils/postAuthRedirect";

interface SignInPageProps {
  searchParams: Promise<{
    email?: string | string[];
    next?: string | string[];
  }>;
}

// An assessment link sends a learner here with the address to come back to and,
// for a private assessment, the email they were invited by.
const SignInPage = async ({ searchParams }: SignInPageProps) => {
  const { email, next } = await searchParams;

  return (
    <SignIn
      invitedEmail={typeof email === "string" && email.trim() ? email.trim() : null}
      next={isInternalPath(next) ? next : null}
    />
  );
};

export default SignInPage;
