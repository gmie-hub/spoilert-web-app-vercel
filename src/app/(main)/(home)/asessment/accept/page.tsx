import { notFound, redirect } from "next/navigation";

import { assessmentInvitationPath } from "@spt/screens/main/home/assessments/paths";
import { readParam } from "@spt/screens/main/takeAssessment/linkParams";

interface MisspeltInvitationPageProps {
  searchParams: Promise<{
    token?: string | string[];
    email?: string | string[];
    assessment_id?: string | string[];
  }>;
}

// Invitations were once sent as /asessment/accept (one "s"; the iOS links file
// still opens the app for it). A browser that opens one is sent to the right
// address, with everything the link carried.
export default async function MisspeltInvitationPage({
  searchParams,
}: MisspeltInvitationPageProps) {
  const { token, email, assessment_id: id } = await searchParams;
  const assessmentId = readParam(id);

  if (!assessmentId) notFound();

  redirect(
    assessmentInvitationPath(assessmentId, {
      token: readParam(token),
      email: readParam(email),
    }),
  );
}
