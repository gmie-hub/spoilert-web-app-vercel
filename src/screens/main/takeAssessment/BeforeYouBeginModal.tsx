"use client";

import { type FormEvent, useId, useState } from "react";

import Button from "@spt/components/button";
import { TextInput } from "@spt/screens/main/assessmentPortal/formControls";
import PortalModal from "@spt/screens/main/assessmentPortal/PortalModal";

import { placeholderFor } from "./format";

interface BeforeYouBeginModalProps {
  /** What the tutor asked for, by label ("Matric Number", "Employee ID"…). */
  fields: string[];
  isSubmitting: boolean;
  /** Called with what they typed, by the same labels. */
  onSubmit: (info: Record<string, string>) => void;
  onClose: () => void;
}

// Asks for the details the tutor wants tied to the attempt. Every one is
// required, so the button waits until each has something in it.
const BeforeYouBeginModal = ({
  fields,
  isSubmitting,
  onSubmit,
  onClose,
}: BeforeYouBeginModalProps) => {
  const idPrefix = useId();
  const [values, setValues] = useState<Record<string, string>>({});

  const canContinue = fields.every(
    (label) => (values[label] ?? "").trim() !== "",
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!canContinue || isSubmitting) return;

    onSubmit(
      Object.fromEntries(
        fields.map((label) => [label, (values[label] ?? "").trim()]),
      ),
    );
  };

  return (
    <PortalModal
      title="Before You Begin"
      onClose={() => {
        // Closing mid-request would leave the attempt started with nothing on screen.
        if (!isSubmitting) onClose();
      }}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <p className="text-base leading-7 text-gray-dark sm:text-lg">
          Please provide your details below to associate your identity with this
          secure assessment session.
        </p>

        {fields.map((label, index) => {
          const id = `${idPrefix}-${index}`;

          return (
            <div key={label} className="flex flex-col gap-2">
              <label htmlFor={id} className="text-base font-medium text-black">
                {label}{" "}
                <span aria-hidden="true" className="text-red">
                  *
                </span>
                <span className="sr-only">(required)</span>
              </label>

              <TextInput
                id={id}
                value={values[label] ?? ""}
                onChange={(value) =>
                  setValues((current) => ({ ...current, [label]: value }))
                }
                placeholder={placeholderFor(label)}
              />
            </div>
          );
        })}

        <Button
          type="submit"
          variant="darkBlue"
          disabled={!canContinue || isSubmitting}
          className="w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Starting..." : "Continue to Assessment"}
        </Button>
      </form>
    </PortalModal>
  );
};

export default BeforeYouBeginModal;
