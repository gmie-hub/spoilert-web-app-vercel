"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import Button from "@spt/components/button";
import {
  assessmentIntroPath,
  assessmentResultPath,
} from "@spt/screens/main/home/assessments/paths";
import {
  isAnswered,
  useTakeAssessmentStore,
} from "@spt/store/takeAssessmentStore";

import AssessmentHeading from "./AssessmentHeading";
import AssessmentMessage from "./AssessmentMessage";
import Navigator from "./Navigator";
import PageFrame from "./PageFrame";
import QuestionBody from "./QuestionBody";
import QuestionsSkeleton from "./QuestionsSkeleton";
import SubmitModal from "./SubmitModal";
import { fetchAttemptResult, submitAttempt } from "./takeAssessmentApi";
import TimeCard from "./TimeCard";
import { useAnswerSaver } from "./useAnswerSaver";
import { useIsClient } from "./useIsClient";
import { useRemainingSeconds } from "./useRemainingSeconds";

const errorMessageOf = (error: unknown) =>
  error instanceof Error && error.message
    ? error.message
    : "We couldn't submit your assessment. Please try again.";

// Below this width the navigator sits under the question, so changing question
// scrolls back up to it.
const STACKED_LAYOUT_QUERY = "(max-width: 1023px)";

// The assessment itself: one question at a time with the clock above it, a
// navigator to jump around, and a confirmation before it is handed in. When the
// clock reaches zero the attempt is handed in as it stands.
const QuestionsPage = ({ assessmentId }: { assessmentId: string }) => {
  const router = useRouter();
  const isClient = useIsClient();

  const stored = useTakeAssessmentStore((state) => state.attempt);
  const setAnswer = useTakeAssessmentStore((state) => state.setAnswer);
  const goTo = useTakeAssessmentStore((state) => state.goTo);
  const attempt = stored?.assessmentId === assessmentId ? stored : null;
  // Sent by every request here when no one is logged in. Missing on an attempt
  // begun before the page kept it.
  const linkToken = attempt?.linkToken ?? null;

  const remaining = useRemainingSeconds(attempt?.endsAt ?? null);
  const { queue, flushTyping, saveAll, whenSaved } = useAnswerSaver(
    attempt?.attemptId ?? null,
    linkToken,
  );

  const [confirming, setConfirming] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const submittingRef = useRef(false);
  const finishedRef = useRef(false);
  const timeUpHandledRef = useRef(false);

  // Nothing is in progress (a refresh in another tab, a stale link): back to the
  // assessment's own page. Not while the attempt is being handed in, which
  // clears it on the way to the result.
  useEffect(() => {
    if (!isClient || attempt || finishedRef.current) return;

    router.replace(assessmentIntroPath(assessmentId));
  }, [isClient, attempt, assessmentId, router]);

  const submit = useCallback(async () => {
    if (!attempt || submittingRef.current) return;

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      // Already handed in on an earlier try whose result didn't load: only the
      // result is left to read.
      if (!attempt.submitted) {
        // An answer that never reached the server would be marked as unanswered.
        if (!(await saveAll(attempt.questions, attempt.answers))) {
          throw new Error(
            "Some answers couldn't be saved. Check your connection and try again.",
          );
        }

        await submitAttempt(attempt.attemptId, linkToken);
        useTakeAssessmentStore.getState().markSubmitted();
      }

      const outcome = await fetchAttemptResult({
        attemptId: attempt.attemptId,
        questionCount: attempt.questions.length,
        // Missing on an attempt begun before the page kept it.
        startedAt: attempt.startedAt ?? null,
        linkToken,
      });

      finishedRef.current = true;
      useTakeAssessmentStore.getState().finish({
        assessmentId: attempt.assessmentId,
        title: attempt.title,
        ...outcome,
      });
      router.replace(assessmentResultPath(attempt.assessmentId));
    } catch (error) {
      toast.error(errorMessageOf(error));
      submittingRef.current = false;
      setIsSubmitting(false);
      // Leaves the confirmation open to try again, whether they pressed Submit
      // or the clock ran out.
      setConfirming(true);
    }
  }, [attempt, linkToken, router, saveAll]);

  // The clock has run out: nothing more can be answered.
  const isTimeUp = remaining === 0;

  // At the deadline every answer is saved and the attempt handed in by itself,
  // under a "Time's Up" dialog that can't be closed. If handing in fails the
  // dialog stays, offering only to try again. A page opened after the deadline
  // does the same straight away.
  useEffect(() => {
    if (!isTimeUp || !attempt || timeUpHandledRef.current) return;

    timeUpHandledRef.current = true;
    setConfirming(true);
    void submit();
  }, [isTimeUp, attempt, submit]);

  if (!isClient || !attempt) {
    return (
      <PageFrame>
        <QuestionsSkeleton />
      </PageFrame>
    );
  }

  const question = attempt.questions[attempt.current];

  if (!question) {
    return (
      <PageFrame crumb={attempt.title}>
        <AssessmentMessage
          heading="No Questions To Show"
          description="This assessment has no questions to answer."
        />
      </PageFrame>
    );
  }

  const total = attempt.questions.length;
  const isLast = attempt.current === total - 1;
  const answered = attempt.questions.map((item) => isAnswered(attempt, item.id));
  const answeredCount = answered.filter(Boolean).length;

  const changeQuestion = (index: number) => {
    flushTyping();
    goTo(index);

    if (window.matchMedia(STACKED_LAYOUT_QUERY).matches) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // A picked option, once it's saved, moves them on to the next question:
  // not when the save failed, when they've moved on already or picked again
  // since, or on the last question. A typed answer doesn't, as it's saved
  // whenever the typing pauses, mid-sentence too; Next takes them on.
  const moveOnOnceSaved = async (questionId: string) => {
    if (!(await whenSaved(questionId))) return;

    const now = useTakeAssessmentStore.getState().attempt;
    if (!now || now.attemptId !== attempt.attemptId) return;

    const index = now.questions.findIndex((item) => item.id === questionId);
    if (index === now.current && index < now.questions.length - 1) {
      changeQuestion(index + 1);
    }
  };

  return (
    <PageFrame crumb={attempt.title}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-10">
        <section
          ref={cardRef}
          aria-label="Question"
          className="min-w-0 scroll-mt-24 rounded-2xl bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-10"
        >
          <AssessmentHeading
            title={attempt.title}
            organization={attempt.organization}
          />

          <TimeCard remaining={remaining} index={attempt.current} total={total} />

          <QuestionBody
            key={question.id}
            question={question}
            answer={attempt.answers[question.id] ?? ""}
            onAnswer={(value) => {
              // The dialog covers the page by then; this stops a keyboard
              // that reaches a field behind it.
              if (isTimeUp) return;

              setAnswer(question.id, value);
              queue(question, value);

              if (question.type === "multiple-choice") {
                void moveOnOnceSaved(question.id);
              }
            }}
          />

          {/* Side by side from `sm`; stacked on a phone with the main action on
              top, where two half-width buttons would be too tight for "Submit
              Assessment". */}
          <div className="mt-8 flex flex-col-reverse gap-3 sm:mt-10 sm:flex-row sm:gap-6">
            {attempt.current > 0 && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => changeQuestion(attempt.current - 1)}
              >
                Previous
              </Button>
            )}

            {isLast ? (
              <Button
                variant="darkBlue"
                className="w-full"
                onClick={() => setConfirming(true)}
              >
                Submit Assessment
              </Button>
            ) : (
              <Button
                variant="darkBlue"
                className="w-full"
                onClick={() => changeQuestion(attempt.current + 1)}
              >
                Next
              </Button>
            )}
          </div>
        </section>

        <Navigator
          answered={answered}
          current={attempt.current}
          onSelect={changeQuestion}
        />
      </div>

      {confirming && (
        <SubmitModal
          answered={answeredCount}
          total={total}
          isSubmitting={isSubmitting}
          timeUp={isTimeUp}
          onSubmit={() => void submit()}
          onClose={() => setConfirming(false)}
        />
      )}
    </PageFrame>
  );
};

export default QuestionsPage;
