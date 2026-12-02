"use client";

import { type ChangeEvent, useRef, useState } from "react";

import toast from "react-hot-toast";

import Button from "@spt/components/button";
import type { Participant } from "@spt/store/createAssessmentStore";

import { MAX_UPLOAD_MB } from "./content";
import { DownloadIcon, InfoIcon } from "./icons";
import {
  SAMPLE_HEADERS,
  SAMPLE_ROWS,
  downloadSampleCsv,
  importParticipantsFromCsv,
} from "./participantsCsv";
import PortalModal from "./PortalModal";

const CELL = "border border-gray-lightest px-2 py-0.5 text-left";

// A small picture of how the file should look, built from the same rows as the
// sample download. The last, empty row makes it read as a sheet.
const SamplePreview = () => (
  <table
    aria-label="Example of how the file should be laid out"
    className="mt-4 w-full table-fixed border-collapse bg-white text-[11px] leading-4 text-gray"
  >
    <thead>
      <tr>
        {SAMPLE_HEADERS.map((header) => (
          <th key={header} className={`${CELL} bg-gray-faint font-medium text-black`}>
            {header}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {SAMPLE_ROWS.map(([name, email]) => (
        <tr key={email}>
          <td className={`${CELL} truncate`}>{name}</td>
          <td className={`${CELL} truncate`}>{email}</td>
        </tr>
      ))}
      <tr>
        <td className={`${CELL} h-5`} />
        <td className={`${CELL} h-5`} />
      </tr>
    </tbody>
  </table>
);

const plural = (count: number) => (count === 1 ? "" : "s");

interface UploadParticipantsModalProps {
  /** Everyone already on the list, so repeated emails are skipped. */
  participants: Participant[];
  /**
   * Takes the people read from the file. It may send them somewhere first (an
   * assessment that already exists); "added" is only said once it resolves,
   * and if it throws its message is shown instead.
   */
  onAdd: (participants: Participant[]) => void | Promise<void>;
  onClose: () => void;
}

const UploadParticipantsModal = ({
  participants,
  onAdd,
  onClose,
}: UploadParticipantsModalProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [reading, setReading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChoose = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    // Clear it so choosing the same file again still counts as a change.
    event.target.value = "";

    if (!chosen) return;

    if (!/\.csv$/i.test(chosen.name)) {
      toast.error("Please choose a CSV file.", { id: "assessment-upload" });
      return;
    }
    if (chosen.size > MAX_UPLOAD_MB * 1024 * 1024) {
      toast.error(`That file is larger than ${MAX_UPLOAD_MB}MB.`, {
        id: "assessment-upload",
      });
      return;
    }

    setFile(chosen);
  };

  const handleAdd = async () => {
    if (!file) return;

    setReading(true);

    try {
      let imported: ReturnType<typeof importParticipantsFromCsv>;

      try {
        imported = importParticipantsFromCsv(await file.text(), participants);
      } catch {
        toast.error("We couldn't read that file. Please try again.", {
          id: "assessment-upload",
        });
        return;
      }

      const { participants: added, invalid, duplicates } = imported;

      if (added.length === 0) {
        toast.error(
          "No new participants were found. Each row needs a full name and a valid email address.",
          { id: "assessment-upload" },
        );
        return;
      }

      try {
        await onAdd(added);
      } catch (error) {
        toast.error(
          error instanceof Error && error.message
            ? error.message
            : "We couldn't add these participants. Please try again.",
          { id: "assessment-upload" },
        );
        return;
      }

      const skipped = invalid + duplicates;

      toast.success(
        `${added.length} participant${plural(added.length)} added.${
          skipped > 0
            ? ` ${skipped} row${plural(skipped)} skipped (missing details or already added).`
            : ""
        }`,
      );
    } finally {
      setReading(false);
    }
  };

  return (
    <PortalModal
      title="Upload CSV or Excel File"
      description="Participants will get an email to have access to the assessment."
      onClose={onClose}
    >
      <div className="flex flex-col gap-6">
        <div className="rounded-xl border border-gray-lightest bg-[#FBFBFB] px-3 py-2">
          <p className="text-base font-medium leading-6 text-black">
            Upload CSV or Excel
          </p>

          <div className="mt-1.5 flex h-[38px] items-center justify-between gap-3 rounded-lg border border-gray-lightest bg-white px-3">
            <span
              className={`min-w-0 truncate text-sm ${file ? "text-black" : "text-gray"}`}
            >
              {file ? file.name : "No file selected"}
            </span>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="h-[30px] shrink-0 rounded-lg bg-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
            >
              Browse File
            </button>

            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleChoose}
              className="hidden"
            />
          </div>

          <p className="mt-1.5 flex items-center gap-1.5 text-sm leading-normal text-gray">
            <InfoIcon size={14} className="shrink-0" />
            CSV up to {MAX_UPLOAD_MB}MB
          </p>
        </div>

        <div className="rounded-xl border border-gray-lightest bg-white px-3 py-7">
          <h3 className="text-base font-medium leading-6 text-black">
            Sample CSV File
          </h3>
          <p className="mt-1.5 text-sm leading-normal text-gray">
            To ensure a smooth participant import process, please make sure your
            CSV file is formatted as demonstrated in the example below.
          </p>

          <SamplePreview />

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={downloadSampleCsv}
              className="flex h-10 items-center gap-2 rounded-xl border border-gray-lightest bg-white px-4 text-sm font-semibold text-black transition-colors hover:bg-gray-faint"
            >
              <DownloadIcon size={20} />
              Download Sample File
            </button>
          </div>
        </div>

        <Button
          className="w-full disabled:opacity-40"
          disabled={!file || reading}
          onClick={handleAdd}
        >
          {reading ? "Adding..." : "Add Participant"}
        </Button>

        <Button
          variant="outline"
          className="w-full py-[11px]!"
          onClick={onClose}
        >
          Cancel
        </Button>
      </div>
    </PortalModal>
  );
};

export default UploadParticipantsModal;
