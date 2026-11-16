"use client";

import { useState } from "react";

import Button from "@spt/components/button";

import { ASSESSMENT_TYPES, type AssessmentType } from "./content";

interface AssessmentTypeStepProps {
  /** The type chosen earlier, when the creator has come back to this step. */
  initialType: AssessmentType | null;
  onContinue: (type: AssessmentType) => void;
}

const AssessmentTypeStep = ({
  initialType,
  onContinue,
}: AssessmentTypeStepProps) => {
  const [selectedType, setSelectedType] = useState<AssessmentType | null>(
    initialType,
  );

  return (
    <>
      <h2
        id="assessment-type-label"
        className="text-base font-semibold text-black"
      >
        What type of assessment would you like to create?
      </h2>

      {/* Every card is as tall as the tallest, so a long title or
          description in one doesn't make the others look different. */}
      <div
        role="radiogroup"
        aria-labelledby="assessment-type-label"
        className="mt-6 grid grid-cols-1 gap-x-4 gap-y-6 sm:auto-rows-fr sm:grid-cols-2"
      >
        {ASSESSMENT_TYPES.map(({ value, title, description, icon: Icon }) => {
          const isSelected = selectedType === value;

          return (
            <label
              key={value}
              className={`flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue/40 ${
                isSelected
                  ? "border-blue bg-blue-lightest"
                  : "border-gray-lightest bg-white hover:border-blue-light"
              }`}
            >
              <input
                type="radio"
                name="assessment-type"
                value={value}
                checked={isSelected}
                onChange={() => setSelectedType(value)}
                className="sr-only"
              />

              <Icon size={24} className="text-gray-dark" />

              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-black">{title}</h3>

                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                      isSelected ? "border-blue" : "border-gray-dark"
                    }`}
                  >
                    {isSelected && (
                      <span className="h-2.5 w-2.5 rounded-full bg-blue" />
                    )}
                  </span>
                </div>

                <p className="text-sm text-gray">{description}</p>
              </div>
            </label>
          );
        })}
      </div>

      <Button
        className="mt-10 w-full disabled:opacity-40"
        disabled={!selectedType}
        onClick={() => selectedType && onContinue(selectedType)}
      >
        Save and Continue
      </Button>
    </>
  );
};

export default AssessmentTypeStep;
