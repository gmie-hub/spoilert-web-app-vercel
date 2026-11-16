import ResultPage from "@spt/screens/main/takeAssessment/ResultPage";

interface AssessmentResultRoutePageProps {
  params: Promise<{ assessmentId: string }>;
}

export default async function AssessmentResultRoutePage({
  params,
}: AssessmentResultRoutePageProps) {
  const { assessmentId } = await params;

  return <ResultPage assessmentId={assessmentId} />;
}
