"use client";

import { useState } from "react";

import toast from "react-hot-toast";

import Button from "@spt/components/button";

import { formatDate, formatTime, todayIso } from "./formatters";
import { Field, PickerInput } from "./formControls";
import { CalendarIcon, ClockIcon } from "./icons";
import PortalModal from "./PortalModal";

import type { Premiere } from "./publishAssessment";

interface SchedulePremiereModalProps {
  /** When the assessment stops taking answers; the premiere has to come first. */
  expiryDate: string;
  expiryTime: string;
  /** Resolves once the assessment is scheduled. It shows its own error if not. */
  onSave: (premiere: Premiere) => Promise<void>;
  onClose: () => void;
}

const startOf = ({ date, time }: Premiere) => new Date(`${date}T${time}`);

const SchedulePremiereModal = ({
  expiryDate,
  expiryTime,
  onSave,
  onClose,
}: SchedulePremiereModalProps) => {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [saving, setSaving] = useState(false);

  // Returns the reason the choice can't be used, or null when it can.
  const problem = (): string | null => {
    if (!date) return "Please select the date the assessment should go live.";
    if (!time) return "Please select the time the assessment should go live.";

    const premiere = startOf({ date, time });

    if (premiere.getTime() <= Date.now()) {
      return "Please choose a date and time that haven't passed yet.";
    }

    if (
      expiryDate &&
      expiryTime &&
      premiere.getTime() >= startOf({ date: expiryDate, time: expiryTime }).getTime()
    ) {
      return `The premiere must be before the assessment expires on ${formatDate(
        expiryDate,
      )} at ${formatTime(expiryTime)}.`;
    }

    return null;
  };

  const handleSave = async () => {
    const reason = problem();

    if (reason) {
      toast.error(reason, { id: "assessment-premiere" });
      return;
    }

    setSaving(true);

    try {
      await onSave({ date, time });
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalModal title="Schedule Assessment Premiere" onClose={onClose}>
      {/* A form, so Enter saves. */}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void handleSave();
        }}
      >
        <div className="flex flex-col gap-6">
          <Field id="premiere-date" label="Date">
            <PickerInput
              id="premiere-date"
              type="date"
              value={date}
              display={formatDate(date)}
              placeholder="Select date"
              icon={CalendarIcon}
              min={todayIso()}
              max={expiryDate || undefined}
              onChange={setDate}
            />
          </Field>

          <Field id="premiere-time" label="Time">
            <PickerInput
              id="premiere-time"
              type="time"
              value={time}
              display={formatTime(time)}
              placeholder="Select time"
              icon={ClockIcon}
              onChange={setTime}
            />
          </Field>
        </div>

        <div className="mt-10 flex flex-col gap-4">
          <Button
            type="submit"
            className="w-full disabled:opacity-40"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save"}
          </Button>

          <Button
            variant="outline"
            className="w-full py-[11px]!"
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </Button>
        </div>
      </form>
    </PortalModal>
  );
};

export default SchedulePremiereModal;
