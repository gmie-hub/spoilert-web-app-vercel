"use client";

import { useState } from "react";

import Button from "@spt/components/button";
import NoData from "@spt/components/noData";
import Bone, { BoneLine } from "@spt/components/skeleton";

import { useAssessmentTypes } from "./useAssessmentTypes";

import type { AssessmentType, AssessmentTypeOption } from "./content";

// Every card is as tall as the tallest, so a long title or description in one
// doesn't make the others look different.
const GRID_CLASS =
  "mt-6 grid grid-cols-1 gap-x-4 gap-y-6 sm:auto-rows-fr sm:grid-cols-2";

// The cards' own padding, icon, title row and two lines of description.
const TypeCardSkeleton = () => (
  <div className="flex flex-col gap-2 rounded-xl border border-gray-lightest bg-white p-4">
    <Bone className="h-6 w-6" rounded="rounded-md" />

    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <BoneLine line="h-7" bar="h-4" width="w-2/3" tone="base" className="flex-1" />
        <Bone className="mt-0.5 h-5 w-5 shrink-0" rounded="rounded-full" tone="soft" />
      </div>

      <div>
        <BoneLine />
        <BoneLine width="w-3/4" />
      </div>
    </div>
  </div>
);

const SKELETON_CARDS = 6;

interface TypeCardProps {
  option: AssessmentTypeOption;
  isSelected: boolean;
  onSelect: () => void;
}

const TypeCard = ({
  option: { value, title, description, icon: Icon },
  isSelected,
  onSelect,
}: TypeCardProps) => (
  <label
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
      onChange={onSelect}
      className="sr-only"
    />

    <Icon size={24} className="text-gray-dark" />

    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 break-words text-lg font-semibold text-black">
          {title}
        </h3>

        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
            isSelected ? "border-blue" : "border-gray-dark"
          }`}
        >
          {isSelected && <span className="h-2.5 w-2.5 rounded-full bg-blue" />}
        </span>
      </div>

      {/* Kept even when empty, so a card without one stays the same shape. */}
      <p className="min-h-5 break-words text-sm text-gray">{description}</p>
    </div>
  </label>
);

interface AssessmentTypeStepProps {
  /** The type chosen earlier, when the creator has come back to this step. */
  initialType: AssessmentType | null;
  onContinue: (type: AssessmentType) => void;
}

// The first step: the types come from the API (`GET /assessments/types`).
const AssessmentTypeStep = ({
  initialType,
  onContinue,
}: AssessmentTypeStepProps) => {
  const { types, isLoading, isError, errorMessage, retry, isRetrying } =
    useAssessmentTypes();
  const [selectedType, setSelectedType] = useState<AssessmentType | null>(
    initialType,
  );

  // A draft's type the API no longer offers can't be continued with.
  const canContinue = types.some((option) => option.value === selectedType);

  const renderTypes = () => {
    if (isLoading) {
      return (
        <div aria-busy="true" className={GRID_CLASS}>
          {Array.from({ length: SKELETON_CARDS }, (_, index) => (
            <TypeCardSkeleton key={index} />
          ))}
        </div>
      );
    }

    if (isError) {
      return (
        <div role="alert" className="mt-6">
          <NoData
            heading="We Couldn't Load the Assessment Types"
            description={errorMessage}
          >
            <Button
              variant="outline"
              className="mx-auto w-full max-w-[320px] disabled:opacity-60"
              disabled={isRetrying}
              onClick={retry}
            >
              Try Again
            </Button>
          </NoData>
        </div>
      );
    }

    if (types.length === 0) {
      return (
        <div className="mt-6">
          <NoData
            heading="No Assessment Types Yet"
            description="There are no assessment types to choose from right now. Please check back later."
          />
        </div>
      );
    }

    return (
      <div
        role="radiogroup"
        aria-labelledby="assessment-type-label"
        className={GRID_CLASS}
      >
        {types.map((option) => (
          <TypeCard
            key={option.value}
            option={option}
            isSelected={selectedType === option.value}
            onSelect={() => setSelectedType(option.value)}
          />
        ))}
      </div>
    );
  };

  return (
    <>
      <h2
        id="assessment-type-label"
        className="text-base font-semibold text-black"
      >
        What type of assessment would you like to create?
      </h2>

      {renderTypes()}

      <Button
        className="mt-10 w-full disabled:opacity-40"
        disabled={!canContinue}
        onClick={() => selectedType && canContinue && onContinue(selectedType)}
      >
        Save and Continue
      </Button>
    </>
  );
};

export default AssessmentTypeStep;
