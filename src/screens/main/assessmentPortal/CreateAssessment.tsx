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
  ASSESSMENT_TYPES,
} from "./content";
import OverviewStep from "./OverviewStep";
import ReviewStep from "./ReviewStep";

const CreateAssessment = () => {
  const router = useRouter();

  const step = useCreateAssessmentStore((state) => state.step);
  const editingId = useCreateAssessmentStore((state) => state.editingId);
  const type = useCreateAssessmentStore((state) => state.type);
  const overview = useCreateAssessmentStore((state) => state.overview);
  const setStep = useCreateAssessmentStore((state) => state.setStep);
  const setType = useCreateAssessmentStore((state) => state.setType);
  const updateOverview = useCreateAssessmentStore(
    (state) => state.updateOverview,
  );

  // Every step after the first needs the chosen type. If it's missing (a
  // stale draft, or the page opened directly), start again from the type.
  const activeStep = type ? step : 0;

  useEffect(() => {
    if (step !== activeStep) setStep(activeStep);
  }, [step, activeStep, setStep]);

  // Each step is a new screen, so it should open at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeStep]);

  const typeLabel =
    ASSESSMENT_TYPES.find((option) => option.value === type)?.title ?? "";

  const goBack = () => {
    if (activeStep === 0) {
      // An assessment being edited goes back to its own page.
      router.push(editingId ? assessmentPath(editingId) : ASSESSMENT_PORTAL_PATH);
      return;
    }

    setStep(activeStep - 1);
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <AssessmentTypeStep
            initialType={type}
            onContinue={(selected) => {
              setType(selected);
              setStep(1);
            }}
          />
        );
      case 1:
        return (
          type && (
            <OverviewStep
              type={type}
              typeLabel={typeLabel}
              overview={overview}
              onChange={updateOverview}
              onContinue={() => setStep(2)}
            />
          )
        );
      case 2:
        return (
          <AddQuestionsStep
            typeLabel={typeLabel}
            onPrevious={() => setStep(1)}
            onContinue={() => setStep(3)}
          />
        );
      case 3:
        return (
          <AccessParticipantsStep
            typeLabel={typeLabel}
            onPrevious={() => setStep(2)}
            onContinue={() => setStep(4)}
          />
        );
      default:
        return <ReviewStep typeLabel={typeLabel} onEdit={setStep} />;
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
