import { notFound } from "next/navigation";

import AssessmentIntroPage from "@spt/screens/main/takeAssessment/AssessmentIntroPage";
import {
  readParam,
  readTokenParam,
} from "@spt/screens/main/takeAssessment/linkParams";

interface SharedAssessmentPageProps {
  searchParams: Promise<{
    id?: string | string[];
    token?: string | string[];
    email?: string | string[];
  }>;
}

// An assessment's own page: /assessment?id=23, plus &token=… when the link
// carries one (the mobile app opens it this way). Every link in the app to an
// assessment's details comes here too.
export default async function SharedAssessmentPage({
  searchParams,
}: SharedAssessmentPageProps) {
  const { id, token, email } = await searchParams;
  const assessmentId = readParam(id);

  if (!assessmentId) notFound();

  return (
    <AssessmentIntroPage
      assessmentId={assessmentId}
      invitedEmail={readParam(email)}
      accessToken={readTokenParam(token)}
    />
  );
}
