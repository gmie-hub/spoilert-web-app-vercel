import { redirect } from "next/navigation";

import { assessmentIntroPath } from "@spt/screens/main/home/assessments/paths";
import { readParam } from "@spt/screens/main/takeAssessment/linkParams";

interface AssessmentRoutePageProps {
  params: Promise<{ assessmentId: string }>;
  searchParams: Promise<{
    email?: string | string[];
    token?: string | string[];
  }>;
}

// The page used to live here. It is /assessment?id=… now (the address the
// mobile app opens), so an older link is sent there with what it carried.
export default async function AssessmentRoutePage({
  params,
  searchParams,
}: AssessmentRoutePageProps) {
  const { assessmentId } = await params;
  const { email, token } = await searchParams;

  redirect(
    assessmentIntroPath(assessmentId, {
      token: readParam(token),
      email: readParam(email),
    }),
  );
}
