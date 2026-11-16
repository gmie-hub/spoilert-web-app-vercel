"use client";

import { useState } from "react";

import toast from "react-hot-toast";

import { makeInfoFieldId } from "@spt/store/createAssessmentStore";
import type { InfoField } from "@spt/store/createAssessmentStore";

import { CheckRow, Toggle } from "./formControls";
import { PlusCircleIcon, TrashIcon } from "./icons";

interface AdditionalInfoPanelProps {
  enabled: boolean;
  fields: InfoField[];
  /** Sample details for the hint, which differ by type ("matric number etc"). */
  examples: string;
  onEnabledChange: (enabled: boolean) => void;
  onFieldsChange: (fields: InfoField[]) => void;
}

const AdditionalInfoPanel = ({
  enabled,
  fields,
  examples,
  onEnabledChange,
  onFieldsChange,
}: AdditionalInfoPanelProps) => {
  const [draft, setDraft] = useState("");

  const addField = () => {
    const label = draft.trim();
    const id = makeInfoFieldId(label);

    if (!id) return;

    if (fields.some((field) => field.id === id)) {
      toast.error("That detail is already in the list.");
      return;
    }

    onFieldsChange([...fields, { id, label, selected: true, custom: true }]);
    setDraft("");
  };

  const toggleField = (id: string, selected: boolean) =>
    onFieldsChange(
      fields.map((field) => (field.id === id ? { ...field, selected } : field)),
    );

  const removeField = (id: string) =>
    onFieldsChange(fields.filter((field) => field.id !== id));

  return (
    <section className="rounded-xl border border-blue-light bg-blue-lightest p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-blue">
            Request Additional Information
          </h3>
          {/* The slightly tighter tracking keeps this on one line beside the
              toggle at the card's full width; narrower screens wrap it. */}
          <p className="mt-1.5 text-pretty text-sm leading-normal tracking-tight text-gray">
            Enable this to collect extra details like {examples}
          </p>
        </div>

        <Toggle
          checked={enabled}
          onChange={onEnabledChange}
          label="Request additional information"
        />
      </div>

      {enabled && (
        <div className="mt-3 flex flex-col gap-3">
          <h4 className="text-sm font-semibold leading-normal text-black">
            Multi-select options
          </h4>

          <div className="flex flex-col gap-3">
            {fields.map((field) => (
              <CheckRow
                key={field.id}
                label={field.label}
                checked={field.selected}
                onChange={(selected) => toggleField(field.id, selected)}
                trailing={
                  field.custom && (
                    <button
                      type="button"
                      aria-label={`Remove ${field.label}`}
                      onClick={(event) => {
                        // The row is a label, so stop the click ticking the box.
                        event.preventDefault();
                        removeField(field.id);
                      }}
                      className="shrink-0 text-red"
                    >
                      <TrashIcon size={22} />
                    </button>
                  )
                }
              />
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t border-blue-light pt-3">
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-sm font-semibold leading-normal text-black">
                Custom fields
              </h4>

              <button
                type="button"
                onClick={addField}
                className="flex h-8 items-center gap-2 rounded-lg border border-blue-light px-4 text-sm font-semibold text-blue transition-colors hover:bg-white/60"
              >
                <PlusCircleIcon size={20} />
                Add
              </button>
            </div>

            <div className="flex h-12 items-center gap-2.5 rounded-xl border border-gray-lightest bg-[#FBFBFB] px-3 transition-colors focus-within:border-gray-darkest">
              <PlusCircleIcon size={20} className="shrink-0 text-gray-light" />
              <input
                type="text"
                value={draft}
                placeholder="Enter new field to request"
                aria-label="New field to request"
                autoComplete="off"
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addField();
                  }
                }}
                className="min-w-0 flex-1 bg-transparent text-sm text-black outline-none placeholder:text-gray-light"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdditionalInfoPanel;
