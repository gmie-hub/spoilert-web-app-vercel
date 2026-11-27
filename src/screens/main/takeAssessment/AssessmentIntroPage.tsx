"use client";

import { useEffect, useState } from "react";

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
import {
  IN_PROGRESS_TEXT,
  attemptAllowance,
  attemptsLeftText,
  noAttemptsLeftText,
} from "./attempts";
import BeforeYouBeginModal from "./BeforeYouBeginModal";
import IntroCard from "./IntroCard";
import IntroSkeleton from "./IntroSkeleton";
import PageFrame from "./PageFrame";
import ScheduledNotice from "./ScheduledNotice";
import { startAssessment } from "./takeAssessmentApi";
import { useAssessmentOverview } from "./useAssessmentOverview";
import { useIsClient } from "./useIsClient";
import { useRemainingSeconds } from "./useRemainingSeconds";

// A plain button: the shared one grows on hover, which a button that can't be
// pressed shouldn't.
const UnavailableButton = ({ children }: { children: string }) => (
  <button
    type="button"
    disabled
    className="w-full cursor-not-allowed rounded-xl bg-blue/40 px-6 py-3 font-semibold text-white"
  >
    {children}
  </button>
);

const ActionNote = ({ children }: { children: string }) => (
  <p className="text-center text-sm leading-6 text-gray">{children}</p>
);

interface AssessmentIntroPageProps {
  assessmentId: string;
  /** The email a private assessment's invitation was sent to, from its link. */
  invitedEmail: string | null;
  /** From a shared link (`?token=`); lets them start without logging in. */
  accessToken?: string | null;
}

// An assessment's own page, in one of three states:
// - scheduled and not open yet: a countdown and "Not Available Yet", for
//   everyone. At zero it turns into one of the other two by itself;
// - logged in, or carrying the link's token: "Start Assessment", which first
//   asks for whatever details the tutor wants tied to the attempt. A signed-in
//   learner is told how many of the allowed attempts they have left, can
//   continue one still running, and can't start once none are left;
// - neither: Sign Up / Log In, which bring the learner back here.
const AssessmentIntroPage = ({
  assessmentId,
  invitedEmail,
  accessToken = null,
}: AssessmentIntroPageProps) => {
  const router = useRouter();
  const { overview, isLoading, isError, errorMessage } = useAssessmentOverview(
    assessmentId,
    accessToken,
  );
  const opensIn = useRemainingSeconds(overview?.premiereAt ?? null);
  const isScheduled = opensIn !== null && opensIn > 0;

  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isClient = useIsClient();
  // An attempt already under way (they came back from the questions) is
  // continued, never started again, which would restart the clock.
  const resuming = useTakeAssessmentStore(
    (state) => isClient && state.attempt?.assessmentId === assessmentId,
  );

  // The link opened again while that attempt is under way: the rest of it goes
  // with the token this link brought (a newer one from the app, or one the
  // attempt never had).
  useEffect(() => {
    if (resuming && accessToken) {
      useTakeAssessmentStore.getState().setLinkToken(accessToken);
    }
  }, [resuming, accessToken]);

  // Only the signed-in learner's own attempts are counted; someone with just
  // the link's token can't be told apart from anyone else.
  const allowance = overview
    ? attemptAllowance(overview, user ? String(user.id) : null, Date.now())
    : null;
  // One under way, in this tab or (by the API's account) elsewhere.
  const canContinue = resuming || Boolean(allowance?.inProgress);
  const outOfAttempts =
    Boolean(user) && allowance?.remaining === 0 && !canContinue;

  const [askingForInfo, setAskingForInfo] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const begin = async (info: Record<string, string>) => {
    if (!overview || isStarting) return;

    setIsStarting(true);

    try {
      const started = await startAssessment(overview.id, {
        info,
        linkToken: accessToken,
        assessmentToken: overview.accessToken,
        timeLimitMinutes: overview.timeLimitMinutes,
      });

      useTakeAssessmentStore.getState().begin({
        assessmentId: overview.id,
        attemptId: started.attemptId,
        // The questions page's requests send it too.
        linkToken: accessToken,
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
    if (!overview || isScheduled || outOfAttempts) return;

    if (resuming) {
      router.push(assessmentQuestionsPath(overview.id));
      return;
    }

    // Continuing one: their details went with it when it was started.
    if (overview.requestedInfo.length > 0 && !canContinue) {
      setAskingForInfo(true);
      return;
    }

    void begin({});
  };

  const backToHome = (
    <Button
      variant="outline"
      className="w-full"
      onClick={() => router.push("/")}
    >
      Back to Home
    </Button>
  );

  const renderActions = () => {
    if (isScheduled) {
      return (
        <>
          <UnavailableButton>Not Available Yet</UnavailableButton>
          {backToHome}
        </>
      );
    }

    // Until the saved login has loaded we can't tell which buttons to show,
    // unless the link's token already lets them start.
    if (!accessToken && !hasHydrated) {
      return <Bone className="h-12 w-full" rounded="rounded-xl" />;
    }

    if (!accessToken && !user) {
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

    if (outOfAttempts && allowance?.allowed) {
      return (
        <>
          <ActionNote>{noAttemptsLeftText(allowance.allowed)}</ActionNote>
          <UnavailableButton>No Attempts Left</UnavailableButton>
          {backToHome}
        </>
      );
    }

    let note: string | null = null;
    if (canContinue) note = IN_PROGRESS_TEXT;
    else if (user && allowance) note = attemptsLeftText(allowance);

    return (
      <>
        {note && <ActionNote>{note}</ActionNote>}

        <Button
          variant="darkBlue"
          className="w-full disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isStarting}
          onClick={handleStart}
        >
          {canContinue ? "Continue Assessment" : "Start Assessment"}
        </Button>

        {backToHome}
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

    return (
      <IntroCard
        overview={overview}
        notice={
          isScheduled && overview.premiereAt ? (
            <ScheduledNotice
              premiereAt={overview.premiereAt}
              secondsLeft={opensIn ?? 0}
            />
          ) : null
        }
        actions={renderActions()}
      />
    );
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
