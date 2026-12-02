import { notFound } from "next/navigation";

import { assessmentInvitationPath } from "@spt/screens/main/home/assessments/paths";
import AssessmentIntroPage from "@spt/screens/main/takeAssessment/AssessmentIntroPage";
import {
  readParam,
  readTokenParam,
} from "@spt/screens/main/takeAssessment/linkParams";

interface AssessmentInvitationPageProps {
  searchParams: Promise<{
    token?: string | string[];
    email?: string | string[];
    assessment_id?: string | string[];
  }>;
}

// A private assessment's invitation, as its email links to it:
// /assessment/accept?token=…&email=…&assessment_id=17. The same page as
// /assessment?id=…: the token isn't a login (it goes in the start's body), and
// the invited email is the one the login and sign-up pages ask for. It stays
// at this address, so logging in comes back here.
export default async function AssessmentInvitationPage({
  searchParams,
}: AssessmentInvitationPageProps) {
  const { token, email, assessment_id: id } = await searchParams;
  const assessmentId = readParam(id);

  if (!assessmentId) notFound();

  const accessToken = readTokenParam(token);
  const invitedEmail = readParam(email);

  return (
    <AssessmentIntroPage
      assessmentId={assessmentId}
      invitedEmail={invitedEmail}
      accessToken={accessToken}
      returnPath={assessmentInvitationPath(assessmentId, {
        token: accessToken,
        email: invitedEmail,
      })}
    />
  );
}
