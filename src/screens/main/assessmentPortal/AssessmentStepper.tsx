import Image from "next/image";

import ActiveIcon from "@spt/assets/icons/active-step.svg";
import CompletedIcon from "@spt/assets/icons/assessment-step-done.svg";
import InactiveIcon from "@spt/assets/icons/inactive-step.svg";

interface AssessmentStepperProps {
  steps: string[];
  /** 0-based index of the step the user is on. */
  activeStep: number;
}

// The assessment flow's own stepper. It uses the same step icons as the Spoylz
// stepper, but the rows are tighter and a connector joins every pair of steps.
const AssessmentStepper = ({ steps, activeStep }: AssessmentStepperProps) => (
  <ol aria-label="Assessment progress" className="flex flex-col">
    {steps.map((label, index) => {
      const isActive = index === activeStep;
      const isCompleted = index < activeStep;
      const icon = isCompleted
        ? CompletedIcon
        : isActive
          ? ActiveIcon
          : InactiveIcon;

      return (
        <li
          key={label}
          aria-current={isActive ? "step" : undefined}
          className="relative mb-8 flex h-8 items-center gap-2"
        >
          <Image src={icon} alt="" width={32} height={32} aria-hidden="true" />

          <span
            className={`text-lg ${
              isActive || isCompleted
                ? "font-medium text-black"
                : "font-normal text-gray-light"
            }`}
          >
            {label}
          </span>

          {index < steps.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute left-4 top-full h-8 w-0.5 -translate-x-1/2 bg-[#EAECF0]"
            />
          )}
        </li>
      );
    })}
  </ol>
);

export default AssessmentStepper;
