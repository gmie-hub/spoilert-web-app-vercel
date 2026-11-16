"use client";

import Button from "@spt/components/button";
import type {
  AssessmentOverview,
} from "@spt/store/createAssessmentStore";

import AdditionalInfoPanel from "./AdditionalInfoPanel";
import { MAX_TIME_LIMIT_DIGITS } from "./content";
import { formatDate, formatTime, todayIso } from "./formatters";
import {
  Field,
  PickerInput,
  TextAreaInput,
  TextInput,
  UnitInput,
} from "./formControls";
import { CalendarIcon, ClockIcon, InfoIcon } from "./icons";
import { additionalInfoExamples, getOverviewFields } from "./overviewFields";
import StepHeading from "./StepHeading";

import type { AssessmentType } from "./content";

interface OverviewStepProps {
  type: AssessmentType;
  typeLabel: string;
  overview: AssessmentOverview;
  onChange: (patch: Partial<AssessmentOverview>) => void;
  onContinue: () => void;
}

const ExpiryHint = ({ children }: { children: string }) => (
  <p className="mt-2 flex items-start gap-2 text-xs leading-normal text-gray">
    <InfoIcon size={16} className="shrink-0" />
    <span>{children}</span>
  </p>
);

const OverviewStep = ({
  type,
  typeLabel,
  overview,
  onChange,
  onContinue,
}: OverviewStepProps) => {
  const typeFields = getOverviewFields(type);

  const detail = (key: string) => overview.details[key] ?? "";

  // Department is the only optional field.
  const isComplete =
    overview.title.trim() !== "" &&
    overview.description.trim() !== "" &&
    overview.instruction.trim() !== "" &&
    Number(overview.timeLimit) > 0 &&
    overview.expiryDate !== "" &&
    overview.expiryTime !== "" &&
    typeFields.every((field) => field.optional || detail(field.key).trim() !== "");

  return (
    <>
      <StepHeading title="Overview" typeLabel={typeLabel} />

      <div className="mt-6 flex flex-col gap-6">
        <Field id="assessment-title" label="Assessment Title">
          <TextInput
            id="assessment-title"
            value={overview.title}
            onChange={(title) => onChange({ title })}
            placeholder="Enter a title for your assessment"
          />
        </Field>

        {typeFields.map((field) => (
          <Field
            key={field.key}
            id={`assessment-${field.key}`}
            label={field.label}
          >
            <TextInput
              id={`assessment-${field.key}`}
              value={detail(field.key)}
              onChange={(value) =>
                onChange({
                  details: { ...overview.details, [field.key]: value },
                })
              }
              placeholder={field.placeholder}
            />
          </Field>
        ))}

        <Field id="assessment-description" label="Description">
          <TextAreaInput
            id="assessment-description"
            value={overview.description}
            onChange={(description) => onChange({ description })}
            placeholder="Write a short description for learners"
          />
        </Field>

        <Field id="assessment-instruction" label="Instruction">
          <TextAreaInput
            id="assessment-instruction"
            value={overview.instruction}
            onChange={(instruction) => onChange({ instruction })}
            placeholder="Add an instruction for participants"
          />
        </Field>

        <Field id="assessment-time-limit" label="Time Limit">
          <UnitInput
            id="assessment-time-limit"
            value={overview.timeLimit}
            onChange={(timeLimit) => onChange({ timeLimit })}
            placeholder="Set time limit for the whole assessment"
            unit="Minutes"
            maxLength={MAX_TIME_LIMIT_DIGITS}
          />
        </Field>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <Field id="assessment-expiry-date" label="Expiry Date">
              <PickerInput
                id="assessment-expiry-date"
                type="date"
                value={overview.expiryDate}
                display={formatDate(overview.expiryDate)}
                placeholder="Select date"
                icon={CalendarIcon}
                min={todayIso()}
                onChange={(expiryDate) => onChange({ expiryDate })}
              />
            </Field>
            <ExpiryHint>Participants won’t have access after this date</ExpiryHint>
          </div>

          <div>
            <Field id="assessment-expiry-time" label="Expiry Time">
              <PickerInput
                id="assessment-expiry-time"
                type="time"
                value={overview.expiryTime}
                display={formatTime(overview.expiryTime)}
                placeholder="Select time"
                icon={ClockIcon}
                onChange={(expiryTime) => onChange({ expiryTime })}
              />
            </Field>
            <ExpiryHint>Participants won’t have access after this time</ExpiryHint>
          </div>
        </div>

        <AdditionalInfoPanel
          enabled={overview.requestInfo}
          fields={overview.infoFields}
          examples={additionalInfoExamples(type)}
          onEnabledChange={(requestInfo) => onChange({ requestInfo })}
          onFieldsChange={(infoFields) => onChange({ infoFields })}
        />
      </div>

      <Button
        className="mt-10 w-full disabled:opacity-40"
        disabled={!isComplete}
        onClick={onContinue}
      >
        Save and continue
      </Button>
    </>
  );
};

export default OverviewStep;
