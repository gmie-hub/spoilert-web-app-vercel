import type { Participant } from "@spt/store/createAssessmentStore";
import api from "@spt/utils/apiClient";

import { type ApiResponse, apiMessageOf, failureIn, toApiId } from "./apiErrors";
import { buildParticipantsUploadCsv } from "./participantsCsv";

// Adding people to a private assessment is two requests:
// 1. `POST /assessments/participants/{id}/load`, form data `file`: the API reads
//    the file and hands back an `import_id`;
// 2. `POST /assessments/participants/{id}` with that `import_id` and the
//    participants as `{ full_name, email }`.
// The file is built from the list as it stands (see `buildParticipantsUploadCsv`),
// so people added by hand go the same way as those from a spreadsheet.

const ADD_FAILED = "We couldn't add the participants. Please try again.";

const participantsPath = (assessmentId: string) =>
  `/assessments/participants/${encodeURIComponent(assessmentId)}`;

// The import's id, wherever the response puts it.
const importIdOf = (data: unknown): string | null => {
  const body = data as {
    import_id?: unknown;
    id?: unknown;
    import?: { id?: unknown } | null;
    data?: { import_id?: unknown } | null;
  } | null;
  const id =
    body?.import_id ?? body?.import?.id ?? body?.data?.import_id ?? body?.id;

  return typeof id === "number" || (typeof id === "string" && id.trim())
    ? String(id)
    : null;
};

const loadParticipantsFile = async (
  assessmentId: string,
  participants: Participant[],
  failedMessage: string,
): Promise<string> => {
  const form = new FormData();
  form.append(
    "file",
    new File([buildParticipantsUploadCsv(participants)], "participants.csv", {
      type: "text/csv",
    }),
  );

  let data: ApiResponse;

  try {
    ({ data } = await api.post<ApiResponse>(
      `${participantsPath(assessmentId)}/load`,
      form,
      // Without it the client's JSON default would turn the form into JSON;
      // the browser fills in the boundary.
      { headers: { "Content-Type": "multipart/form-data" } },
    ));
  } catch (error) {
    throw new Error(apiMessageOf(error) ?? failedMessage);
  }

  const failure = failureIn(data);
  if (failure) throw new Error(failure);

  const importId = importIdOf(data?.data);
  if (!importId) throw new Error(failedMessage);

  return importId;
};

/**
 * Adds people to a private assessment. Throws an `Error` with the API's own
 * message when it gives one for the creator, otherwise `failedMessage`.
 */
export const saveAssessmentParticipants = async (
  assessmentId: string,
  participants: Participant[],
  failedMessage = ADD_FAILED,
) => {
  if (participants.length === 0) return;

  const importId = await loadParticipantsFile(
    assessmentId,
    participants,
    failedMessage,
  );

  let data: ApiResponse;

  try {
    ({ data } = await api.post<ApiResponse>(participantsPath(assessmentId), {
      import_id: toApiId(importId),
      participants: participants.map(({ name, email }) => ({
        full_name: name.trim(),
        email: email.trim(),
      })),
    }));
  } catch (error) {
    throw new Error(apiMessageOf(error) ?? failedMessage);
  }

  const failure = failureIn(data);
  if (failure) throw new Error(failure);
};
