import QuestionsPage from "@spt/screens/main/takeAssessment/QuestionsPage";

interface AssessmentTakeRoutePageProps {
  params: Promise<{ assessmentId: string }>;
}

export default async function AssessmentTakeRoutePage({
  params,
}: AssessmentTakeRoutePageProps) {
  const { assessmentId } = await params;

  return <QuestionsPage assessmentId={assessmentId} />;
}
