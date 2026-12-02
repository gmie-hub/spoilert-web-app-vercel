"use client";

import { useState } from "react";

import Button from "@spt/components/button";
import DeleteConfirmationModal from "@spt/components/deleteConfirmationModal";
import {
  type Participant,
  useCreateAssessmentStore,
} from "@spt/store/createAssessmentStore";

import AddMethodCard from "./AddMethodCard";
import { ACCESS_OPTIONS, type AccessOption } from "./content";
import {
  FileUploadIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
} from "./icons";
import ParticipantModal from "./ParticipantModal";
import StepHeading from "./StepHeading";
import UploadParticipantsModal from "./UploadParticipantsModal";

interface AccessParticipantsStepProps {
  typeLabel: string;
  onPrevious: () => void;
  onContinue: () => void;
}

interface AccessCardProps {
  option: AccessOption;
  checked: boolean;
  onSelect: () => void;
  /** Already sent with the assessment, so it can't be changed. */
  disabled?: boolean;
}

// A radio button laid out as a card; the native input stays (hidden) so the
// pair can be reached and changed from the keyboard.
const AccessCard = ({
  option,
  checked,
  onSelect,
  disabled = false,
}: AccessCardProps) => (
  <label
    className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 transition-colors ${
      disabled ? "cursor-not-allowed" : "cursor-pointer"
    } ${
      checked
        ? "border-blue bg-blue-lightest"
        : `border-gray-lightest bg-white ${
            disabled ? "opacity-60" : "hover:border-blue-light"
          }`
    }`}
  >
    <input
      type="radio"
      name="assessment-access"
      value={option.value}
      checked={checked}
      disabled={disabled}
      onChange={onSelect}
      className="peer sr-only"
    />

    <span
      aria-hidden="true"
      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] bg-white peer-focus-visible:ring-2 peer-focus-visible:ring-blue/40 ${
        checked ? "border-blue" : "border-gray-darkest"
      }`}
    >
      {checked && <span className="h-2.5 w-2.5 rounded-full bg-blue" />}
    </span>

    <span className="flex flex-col gap-1">
      <span className="text-base font-semibold leading-6 text-black">
        {option.title}
      </span>
      <span className="text-sm leading-normal text-gray">
        {option.description}
      </span>
    </span>
  </label>
);

// Which dialog is open: adding or editing one participant, or uploading a file.
type Dialog =
  | { kind: "manual"; participant: Participant | null }
  | { kind: "upload" };

const AccessParticipantsStep = ({
  typeLabel,
  onPrevious,
  onContinue,
}: AccessParticipantsStepProps) => {
  const draftAccess = useCreateAssessmentStore((state) => state.access);
  const participants = useCreateAssessmentStore((state) => state.participants);
  // Once Publish has created the assessment, who can access it was sent with
  // it and can't be changed here; only the participants still can.
  const createdAs = useCreateAssessmentStore(
    (state) => state.published?.accessibility ?? null,
  );
  const access = createdAs ?? draftAccess;
  const accessLocked = createdAs !== null;
  const setAccess = useCreateAssessmentStore((state) => state.setAccess);
  const addParticipants = useCreateAssessmentStore(
    (state) => state.addParticipants,
  );
  const updateParticipant = useCreateAssessmentStore(
    (state) => state.updateParticipant,
  );
  const removeParticipant = useCreateAssessmentStore(
    (state) => state.removeParticipant,
  );

  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const isPrivate = access === "private";
  // Once a private assessment has people on it, the list replaces the choice.
  const showList = isPrivate && participants.length > 0;

  const handleSaveParticipant = (saved: Participant) => {
    if (dialog?.kind === "manual" && dialog.participant) {
      updateParticipant(saved);
    } else {
      addParticipants([saved]);
    }

    setDialog(null);
  };

  const handleUpload = (added: Participant[]) => {
    addParticipants(added);
    setDialog(null);
  };

  const handleConfirmDelete = () => {
    if (deleteId) removeParticipant(deleteId);
    setDeleteId(null);
  };

  const openManual = () => setDialog({ kind: "manual", participant: null });
  const openUpload = () => setDialog({ kind: "upload" });

  return (
    <>
      <StepHeading title="Access & Participants" typeLabel={typeLabel} />

      {showList ? (
        <div className="mt-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-medium text-black">
              Participants ({participants.length})
            </h3>

            {/* Back to the choice, with nothing picked, so either option can
                be taken; the list is kept for if private is picked again. */}
            {!accessLocked && (
              <Button
                variant="outline"
                className="shrink-0 gap-3! py-[11px]!"
                iconLeft={<PencilIcon size={20} className="block" />}
                onClick={() => setAccess(null)}
              >
                Change Access
              </Button>
            )}
          </div>

          <Button
            className="w-full gap-3!"
            iconLeft={<PlusCircleIcon size={20} className="block" />}
            onClick={openManual}
          >
            Add Participant Manually
          </Button>

          <Button
            variant="outline"
            className="w-full gap-3! py-[11px]!"
            iconLeft={<FileUploadIcon size={20} className="block" />}
            onClick={openUpload}
          >
            Upload CSV or Excel File
          </Button>

          <ul className="flex flex-col gap-4">
            {participants.map((participant) => (
              <li
                key={participant.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-lightest bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-medium leading-6 text-black">
                    {participant.name}
                  </p>
                  <p className="mt-1 truncate text-sm leading-normal text-gray">
                    {participant.email}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    aria-label={`Edit ${participant.name}`}
                    onClick={() => setDialog({ kind: "manual", participant })}
                    className="text-gray-darkest transition-opacity hover:opacity-70"
                  >
                    <PencilIcon size={20} className="block" />
                  </button>

                  <button
                    type="button"
                    aria-label={`Remove ${participant.name}`}
                    onClick={() => setDeleteId(participant.id)}
                    className="text-red transition-opacity hover:opacity-70"
                  >
                    <TrashIcon size={20} className="block" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-6">
          <div role="radiogroup" aria-labelledby="access-heading">
            <h3
              id="access-heading"
              className="text-base font-semibold text-black"
            >
              Select Who Can Access This Assessment
            </h3>

            <div className="mt-4 flex flex-col gap-3">
              {ACCESS_OPTIONS.map((option) => (
                <AccessCard
                  key={option.value}
                  option={option}
                  checked={access === option.value}
                  disabled={accessLocked}
                  onSelect={() => setAccess(option.value)}
                />
              ))}
            </div>

            {accessLocked && (
              <p className="mt-3 text-sm leading-5 text-gray">
                This was saved when your assessment was created, so it
                can&apos;t be changed here.
              </p>
            )}
          </div>

          {isPrivate && (
            <div>
              <h3 className="text-base font-semibold text-black">
                How would you like to add participants?
              </h3>

              <div className="mt-4 flex flex-col gap-4">
                <AddMethodCard
                  icon={PlusCircleIcon}
                  title="Add Manually"
                  description="Enter participants name one at a time"
                  onClick={openManual}
                />
                <AddMethodCard
                  icon={FileUploadIcon}
                  title="Upload CSV or Excel File"
                  description="Add multiple participants using a spreadsheet."
                  onClick={openUpload}
                />
              </div>
            </div>
          )}
        </div>
      )}

      <div className={`${showList ? "mt-8" : "mt-6"} flex flex-col gap-4`}>
        {/* A private assessment can go ahead with nobody on it yet; the others
            need a choice first. */}
        <Button
          className="w-full disabled:opacity-40"
          disabled={!access}
          onClick={onContinue}
        >
          {isPrivate && !showList
            ? "Continue Without Adding Participant"
            : "Save and Continue"}
        </Button>

        <Button
          variant="outline"
          className="w-full py-[11px]!"
          onClick={onPrevious}
        >
          Previous
        </Button>
      </div>

      {dialog?.kind === "manual" && (
        <ParticipantModal
          key={dialog.participant?.id ?? "new"}
          participant={dialog.participant}
          participants={participants}
          onSave={handleSaveParticipant}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.kind === "upload" && (
        <UploadParticipantsModal
          participants={participants}
          onAdd={handleUpload}
          onClose={() => setDialog(null)}
        />
      )}

      <DeleteConfirmationModal
        open={deleteId !== null}
        title="Are You Sure You Want To Delete This Participant?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </>
  );
};

export default AccessParticipantsStep;
