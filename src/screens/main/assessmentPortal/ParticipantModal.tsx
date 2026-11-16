"use client";

import { useState } from "react";

import toast from "react-hot-toast";

import Button from "@spt/components/button";
import {
  type Participant,
  makeLocalId,
} from "@spt/store/createAssessmentStore";

import { Field, TextInput } from "./formControls";
import { isValidEmail } from "./participantsCsv";
import PortalModal from "./PortalModal";

interface ParticipantModalProps {
  /** The participant being edited, or null to add a new one. */
  participant: Participant | null;
  /** Everyone already on the list, so the same email isn't added twice. */
  participants: Participant[];
  onSave: (participant: Participant) => void;
  onClose: () => void;
}

// Rendered fresh each time it opens, so the fields start from the participant
// being edited (or empty) without any resetting.
const ParticipantModal = ({
  participant,
  participants,
  onSave,
  onClose,
}: ParticipantModalProps) => {
  const [name, setName] = useState(participant?.name ?? "");
  const [email, setEmail] = useState(participant?.email ?? "");

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  const canSave = cleanName !== "" && isValidEmail(cleanEmail);

  const handleSubmit = () => {
    if (!canSave) return;

    const taken = participants.some(
      (existing) =>
        existing.email === cleanEmail && existing.id !== participant?.id,
    );

    if (taken) {
      toast.error("A participant with this email address is already added.", {
        id: "assessment-participant",
      });
      return;
    }

    onSave({
      id: participant?.id ?? makeLocalId(),
      name: cleanName,
      email: cleanEmail,
    });
  };

  return (
    <PortalModal
      title={participant ? "Edit Participant" : "Add Participant Manually"}
      description="Participants will get an email to have access to the assessment."
      onClose={onClose}
    >
      {/* A form, so Enter in either field saves. */}
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <Field id="participant-name" label="Full Name">
          <TextInput
            id="participant-name"
            value={name}
            onChange={setName}
            placeholder="Enter the full name of the participant"
          />
        </Field>

        <Field id="participant-email" label="Email Address">
          <TextInput
            id="participant-email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="Enter the email address of the participant"
          />
        </Field>

        <Button
          type="submit"
          className="w-full disabled:opacity-40"
          disabled={!canSave}
        >
          {participant ? "Update Participant" : "Add Participant"}
        </Button>

        <Button
          variant="outline"
          className="w-full py-[11px]!"
          onClick={onClose}
        >
          Cancel
        </Button>
      </form>
    </PortalModal>
  );
};

export default ParticipantModal;
