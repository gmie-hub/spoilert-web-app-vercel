import SignUp from "@spt/screens/auth/signup";
import { isInternalPath } from "@spt/utils/postAuthRedirect";

interface SignUpPageProps {
  searchParams: Promise<{
    email?: string | string[];
    next?: string | string[];
  }>;
}

// An assessment link sends a new learner here with the address to come back to
// and, for a private assessment, the email they were invited by.
const SignUpPage = async ({ searchParams }: SignUpPageProps) => {
  const { email, next } = await searchParams;

  return (
    <SignUp
      invitedEmail={typeof email === "string" && email.trim() ? email.trim() : null}
      next={isInternalPath(next) ? next : null}
    />
  );
};

export default SignUpPage;
