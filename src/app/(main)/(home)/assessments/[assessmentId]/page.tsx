import AssessmentIntroPage from "@spt/screens/main/takeAssessment/AssessmentIntroPage";

interface AssessmentRoutePageProps {
  params: Promise<{ assessmentId: string }>;
  searchParams: Promise<{ email?: string | string[] }>;
}

export default async function AssessmentRoutePage({
  params,
  searchParams,
}: AssessmentRoutePageProps) {
  const { assessmentId } = await params;
  const { email } = await searchParams;

  return (
    <AssessmentIntroPage
      assessmentId={assessmentId}
      // A private assessment's invitation link carries the invited address.
      invitedEmail={typeof email === "string" && email.trim() ? email.trim() : null}
    />
  );
}
