"use client";

import { useEffect } from "react";

import { useRouter } from "next/navigation";

import { assessmentPath } from "@spt/screens/main/profile/assessment-created/paths";
import { useCreateAssessmentStore } from "@spt/store/createAssessmentStore";

import AccessParticipantsStep from "./AccessParticipantsStep";
import AddQuestionsStep from "./AddQuestionsStep";
import AssessmentStepper from "./AssessmentStepper";
import AssessmentTypeStep from "./AssessmentTypeStep";
import BackLink from "./BackLink";
import {
  ASSESSMENT_PORTAL_PATH,
  ASSESSMENT_STEPS,
  assessmentTypeTitle,
} from "./content";
import OverviewStep from "./OverviewStep";
import {
  OVERVIEW_STEP,
  PARTICIPANTS_STEP,
  QUESTIONS_STEP,
  REVIEW_STEP,
  isStepSaved,
} from "./publishProgress";
import ReviewStep from "./ReviewStep";
import { useAssessmentTypes } from "./useAssessmentTypes";

const CreateAssessment = () => {
  const router = useRouter();

  const step = useCreateAssessmentStore((state) => state.step);
  const editingId = useCreateAssessmentStore((state) => state.editingId);
  const type = useCreateAssessmentStore((state) => state.type);
  const overview = useCreateAssessmentStore((state) => state.overview);
  const published = useCreateAssessmentStore((state) => state.published);
  const setStep = useCreateAssessmentStore((state) => state.setStep);
  const setType = useCreateAssessmentStore((state) => state.setType);
  const updateOverview = useCreateAssessmentStore(
    (state) => state.updateOverview,
  );

  // After a Publish that went part of the way, the parts already on the server
  // can't be changed here (there's no endpoint for that yet), so their steps
  // are skipped: a change there would never be sent.
  const isSaved = (index: number) => isStepSaved(published, index);

  // Every step after the first needs the chosen type. If it's missing (a
  // stale draft, or the page opened directly), start again from the type. A
  // saved step opens the review instead, where the notice says what's left.
  let activeStep = type ? step : 0;
  if (isSaved(activeStep)) activeStep = REVIEW_STEP;

  /** The nearest earlier step that can still be changed; null when none can. */
  const previousOpenStep = () => {
    for (let index = activeStep - 1; index >= 0; index -= 1) {
      if (!isSaved(index)) return index;
    }
    return null;
  };

  /** Goes to a step, or to the review if that step's part is already saved. */
  const goTo = (index: number) => setStep(isSaved(index) ? REVIEW_STEP : index);

  // A step's own Previous button: with nothing earlier left to change, back
  // to the review.
  const goPrevious = () => setStep(previousOpenStep() ?? REVIEW_STEP);

  useEffect(() => {
    if (step !== activeStep) setStep(activeStep);
  }, [step, activeStep, setStep]);

  // Each step is a new screen, so it should open at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeStep]);

  // The API's name for the chosen type; until its list has loaded (an
  // assessment opened to be edited starts past this step), the slug's.
  const { types } = useAssessmentTypes();
  const typeLabel =
    types.find((option) => option.value === type)?.title ??
    assessmentTypeTitle(type);

  // The page's Back link: the nearest earlier step that can still be changed,
  // or out of the flow when there's none.
  const goBack = () => {
    const previous = previousOpenStep();

    if (previous === null) {
      // An assessment being edited goes back to its own page.
      router.push(editingId ? assessmentPath(editingId) : ASSESSMENT_PORTAL_PATH);
      return;
    }

    setStep(previous);
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <AssessmentTypeStep
            initialType={type}
            onContinue={(selected) => {
              setType(selected);
              setStep(OVERVIEW_STEP);
            }}
          />
        );
      case OVERVIEW_STEP:
        return (
          type && (
            <OverviewStep
              type={type}
              typeLabel={typeLabel}
              overview={overview}
              onChange={updateOverview}
              onContinue={() => goTo(QUESTIONS_STEP)}
            />
          )
        );
      case QUESTIONS_STEP:
        return (
          <AddQuestionsStep
            typeLabel={typeLabel}
            onPrevious={goPrevious}
            onContinue={() => goTo(PARTICIPANTS_STEP)}
          />
        );
      case PARTICIPANTS_STEP:
        return (
          <AccessParticipantsStep
            typeLabel={typeLabel}
            onPrevious={goPrevious}
            onContinue={() => goTo(REVIEW_STEP)}
          />
        );
      default:
        return <ReviewStep typeLabel={typeLabel} onEdit={goTo} />;
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-4 md:px-10 xl:px-[100px]">
      <BackLink onClick={goBack} />

      <h1 className="mt-10 text-2xl font-semibold leading-9 text-black">
        {editingId ? "Edit Assessment" : "Create Assessment"}
      </h1>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
        <aside className="w-full shrink-0 rounded-xl border border-gray-lightest bg-white px-4 py-6 lg:w-[377px]">
          <h2 className="text-xl font-medium text-black">Assessment Progress</h2>

          <div className="mt-8.5">
            <AssessmentStepper
              steps={ASSESSMENT_STEPS}
              activeStep={activeStep}
            />
          </div>
        </aside>

        <section className="w-full rounded-xl bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.05)] md:p-10 lg:max-w-[619px]">
          {renderStep()}
        </section>
      </div>
    </div>
  );
};

export default CreateAssessment;
