"use client";

import { useMemo, useState } from "react";

import toast from "react-hot-toast";

import DeleteConfirmationModal from "@spt/components/deleteConfirmationModal";
import ParticipantModal from "@spt/screens/main/assessmentPortal/ParticipantModal";
import UploadParticipantsModal from "@spt/screens/main/assessmentPortal/UploadParticipantsModal";
import type { Participant } from "@spt/store/createAssessmentStore";

import { toDateInputValue } from "../../format";
import { useParticipantMutations } from "../../useAssessments";
import TablePagination from "../TablePagination";

import NoParticipants from "./NoParticipants";
import ParticipantsTable from "./ParticipantsTable";
import ParticipantsToolbar from "./ParticipantsToolbar";

import type { StatusFilterValue } from "./ParticipantFilters";
import type { AssessmentDetail, AssessmentParticipant } from "../../types";

const PAGE_SIZE = 7;

// Which dialog is open: adding or editing one participant, or uploading a file.
type Dialog =
  | { kind: "manual"; participant: AssessmentParticipant | null }
  | { kind: "upload" };

const ParticipantsTab = ({ assessment }: { assessment: AssessmentDetail }) => {
  const { participants } = assessment;
  const { addParticipants, updateParticipant, removeParticipant, isRemoving } =
    useParticipantMutations(assessment.id);

  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [deleting, setDeleting] = useState<AssessmentParticipant | null>(null);

  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState<StatusFilterValue>("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return participants.filter(
      (participant) =>
        (!term ||
          participant.name.toLowerCase().includes(term) ||
          participant.email.toLowerCase().includes(term)) &&
        (!date || toDateInputValue(participant.addedAt) === date) &&
        (status === "all" || participant.status === status),
    );
  }, [participants, search, date, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // Removing someone can leave the reader past the last page.
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // A different search or filter starts again from the first page.
  const refilter = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  // The API's own words when it gave some (an email already on the list).
  const failed = (error: unknown, fallback: string) =>
    toast.error(
      error instanceof Error && error.message ? error.message : fallback,
      { id: "assessment-participants" },
    );

  const handleSave = async (saved: Participant) => {
    const editing = dialog?.kind === "manual" ? dialog.participant : null;

    try {
      if (editing) await updateParticipant(saved);
      else await addParticipants([saved]);

      setDialog(null);
    } catch (error) {
      failed(error, "We couldn't save this participant. Please try again.");
    }
  };

  // A failure is left to the upload dialog, which stays open and says so.
  const handleUpload = async (added: Participant[]) => {
    await addParticipants(added);
    setDialog(null);
  };

  const handleDelete = async () => {
    if (!deleting) return;

    try {
      await removeParticipant(deleting.id);
      setDeleting(null);
    } catch (error) {
      failed(error, "We couldn't delete this participant. Please try again.");
    }
  };

  const openManual = () => setDialog({ kind: "manual", participant: null });
  const openUpload = () => setDialog({ kind: "upload" });

  // Anyone can take a public assessment, so there is no list to keep.
  if (assessment.access === "public") {
    return (
      <div className="px-4 py-16 text-center">
        <h2 className="text-xl font-semibold text-black">
          This Assessment Is Public
        </h2>
        <p className="mx-auto mt-2 max-w-[520px] text-base leading-6 text-gray">
          Anyone with the link can take it, so there are no participants to
          manage. Change the access to Private to choose who can take it.
        </p>
      </div>
    );
  }

  return (
    <>
      {participants.length === 0 ? (
        <NoParticipants onAddManually={openManual} onUpload={openUpload} />
      ) : (
        <div>
          <ParticipantsToolbar
            search={search}
            onSearch={refilter(setSearch)}
            date={date}
            onDate={refilter(setDate)}
            status={status}
            onStatus={refilter(setStatus)}
            onAddManually={openManual}
            onUpload={openUpload}
          />

          <div className="mt-4">
            {filtered.length > 0 ? (
              <ParticipantsTable
                participants={visible}
                firstNumber={(currentPage - 1) * PAGE_SIZE + 1}
                onEdit={(participant) =>
                  setDialog({ kind: "manual", participant })
                }
                onDelete={setDeleting}
              />
            ) : (
              <p className="rounded-xl bg-gray-faint px-4 py-12 text-center text-base text-gray">
                No participant matches your search.
              </p>
            )}
          </div>

          <TablePagination
            page={currentPage}
            totalPages={totalPages}
            onChange={setPage}
          />
        </div>
      )}

      {dialog?.kind === "manual" && (
        <ParticipantModal
          key={dialog.participant?.id ?? "new"}
          participant={dialog.participant}
          participants={participants}
          onSave={handleSave}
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
        open={deleting !== null}
        title="Are You Sure You Want To Delete This Participant?"
        isLoading={isRemoving}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
};

export default ParticipantsTab;
