import ResultPage from "@spt/screens/main/profile/assessment-created/result";
import TutorOnly from "@spt/screens/main/profile/assessment-created/TutorOnly";

interface ResultRouteProps {
  params: Promise<{
    assessmentId: string;
    resultId: string;
  }>;
}

export default async function ResultRoute({ params }: ResultRouteProps) {
  const { assessmentId, resultId } = await params;

  return (
    <TutorOnly>
      <ResultPage assessmentId={assessmentId} resultId={resultId} />
    </TutorOnly>
  );
}
