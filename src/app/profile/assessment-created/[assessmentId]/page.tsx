import { Suspense } from "react";

import AssessmentDetailPage from "@spt/screens/main/profile/assessment-created/detail";
import TutorOnly from "@spt/screens/main/profile/assessment-created/TutorOnly";

interface AssessmentDetailRouteProps {
  params: Promise<{
    assessmentId: string;
  }>;
}

export default async function AssessmentDetailRoute({
  params,
}: AssessmentDetailRouteProps) {
  const { assessmentId } = await params;

  // The page reads the open tab from the address, which needs a Suspense
  // boundary around it.
  return (
    <TutorOnly>
      <Suspense>
        <AssessmentDetailPage assessmentId={assessmentId} />
      </Suspense>
    </TutorOnly>
  );
}
