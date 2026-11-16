"use client";

import { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import Button from "@spt/components/button";
import Bone from "@spt/components/skeleton";
import {
  assessmentIntroPath,
  assessmentQuestionsPath,
} from "@spt/screens/main/home/assessments/paths";
import { useAuthStore } from "@spt/store/authStore";
import { useTakeAssessmentStore } from "@spt/store/takeAssessmentStore";
import { authHref } from "@spt/utils/postAuthRedirect";

import AssessmentMessage from "./AssessmentMessage";
import BeforeYouBeginModal from "./BeforeYouBeginModal";
import IntroCard from "./IntroCard";
import IntroSkeleton from "./IntroSkeleton";
import PageFrame from "./PageFrame";
import { startAssessment } from "./takeAssessmentApi";
import { useAssessmentOverview } from "./useAssessmentOverview";
import { useIsClient } from "./useIsClient";

interface AssessmentIntroPageProps {
  assessmentId: string;
  /** The email a private assessment's invitation was sent to, from its link. */
  invitedEmail: string | null;
}

// An assessment's own page. Signed out, it asks the learner to sign up or log in
// and brings them back here; signed in, it starts the attempt, first asking for
// whatever details the tutor wants tied to it.
const AssessmentIntroPage = ({
  assessmentId,
  invitedEmail,
}: AssessmentIntroPageProps) => {
  const router = useRouter();
  const { overview, isLoading, isError, errorMessage } =
    useAssessmentOverview(assessmentId);

  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isClient = useIsClient();
  // An attempt already under way (they came back from the questions) is
  // continued, never started again, which would restart the clock.
  const resuming = useTakeAssessmentStore(
    (state) => isClient && state.attempt?.assessmentId === assessmentId,
  );

  const [askingForInfo, setAskingForInfo] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const begin = async (info: Record<string, string>) => {
    if (!overview || isStarting) return;

    setIsStarting(true);

    try {
      const started = await startAssessment(overview.id, info);

      useTakeAssessmentStore.getState().begin({
        assessmentId: overview.id,
        attemptId: started.attemptId,
        title: overview.title,
        organization: overview.organization,
        endsAt: started.endsAt,
        questions: started.questions,
      });
      router.push(assessmentQuestionsPath(overview.id));
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "We couldn't start the assessment. Please try again.",
      );
      setIsStarting(false);
    }
  };

  const handleStart = () => {
    if (!overview) return;

    if (resuming) {
      router.push(assessmentQuestionsPath(overview.id));
      return;
    }

    if (overview.requestedInfo.length > 0) {
      setAskingForInfo(true);
      return;
    }

    void begin({});
  };

  const renderActions = () => {
    // Until the saved login has loaded we can't tell which buttons to show.
    if (!hasHydrated) {
      return <Bone className="h-12 w-full" rounded="rounded-xl" />;
    }

    if (!user) {
      const next = assessmentIntroPath(assessmentId);

      return (
        <>
          <Button
            variant="darkBlue"
            className="w-full"
            onClick={() =>
              router.push(authHref("/auth/signup", { next, email: invitedEmail }))
            }
          >
            Sign Up
          </Button>

          <p className="text-center text-sm text-gray">
            Already have an account?{" "}
            <Link
              href={authHref("/auth/signin", { next, email: invitedEmail })}
              className="font-semibold text-yellow hover:underline"
            >
              Log In
            </Link>
          </p>
        </>
      );
    }

    return (
      <>
        <Button
          variant="darkBlue"
          className="w-full disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isStarting}
          onClick={handleStart}
        >
          {resuming ? "Continue Assessment" : "Start Assessment"}
        </Button>

        <Button
          variant="outline"
          className="w-full"
          onClick={() => router.push("/")}
        >
          Back to Home
        </Button>
      </>
    );
  };

  const renderBody = () => {
    if (isLoading) return <IntroSkeleton />;

    if (isError) {
      return (
        <AssessmentMessage
          isError
          heading="We Couldn't Load This Assessment"
          description={errorMessage}
        />
      );
    }

    if (!overview) {
      return (
        <AssessmentMessage
          heading="Assessment Not Available"
          description="This assessment may have ended, been removed, or isn't open to you."
        />
      );
    }

    return <IntroCard overview={overview} actions={renderActions()} />;
  };

  return (
    <PageFrame crumb={isLoading ? undefined : (overview?.title ?? "Assessment")}>
      {renderBody()}

      {askingForInfo && overview && (
        <BeforeYouBeginModal
          fields={overview.requestedInfo}
          isSubmitting={isStarting}
          onSubmit={(info) => void begin(info)}
          onClose={() => setAskingForInfo(false)}
        />
      )}
    </PageFrame>
  );
};

export default AssessmentIntroPage;
