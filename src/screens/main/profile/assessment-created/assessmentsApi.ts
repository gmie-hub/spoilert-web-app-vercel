import type { AssessmentAccess } from "@spt/screens/main/assessmentPortal/content";
import { saveAssessmentParticipants } from "@spt/screens/main/assessmentPortal/participantsApi";
import type { Participant } from "@spt/store/createAssessmentStore";

import type {
  AssessmentDetail,
  AssessmentParticipant,
  AssessmentResult,
  AssessmentResultDetail,
  CreatedAssessment,
} from "./types";

// The one place the tutor's assessments are read from.
//
// The app has no assessment endpoint yet (publishing doesn't send anything
// either), so there is nothing to read and these resolve with no assessments.
// When the endpoint exists, call it here and return its response in the shapes
// of `types.ts`. Throw if the request fails; the screens show the error.

/** Every assessment the signed-in tutor has created. */
export const fetchCreatedAssessments = async (): Promise<
  CreatedAssessment[]
> => [];

/**
 * Makes an assessment public or private. Nothing is sent yet; throw when the
 * request fails and the page shows the error and keeps the old choice.
 */
export const changeAssessmentAccess = async (
  id: string,
  access: AssessmentAccess,
): Promise<void> => {
  void id;
  void access;
};

/**
 * Adds people to a private assessment (`participantsApi.ts`: the file, then the
 * list) and returns them as added: just now, not yet started. The page reads
 * the assessment again afterwards for the server's own record.
 */
export const addAssessmentParticipants = async (
  id: string,
  participants: Participant[],
): Promise<AssessmentParticipant[]> => {
  await saveAssessmentParticipants(id, participants);

  const addedAt = new Date().toISOString();

  return participants.map((participant) => ({
    ...participant,
    addedAt,
    status: "not-started",
  }));
};

/** Changes one participant's name or email. Nothing is sent yet. */
export const updateAssessmentParticipant = async (
  id: string,
  participant: Participant,
): Promise<void> => {
  void id;
  void participant;
};

/** Takes one participant off the assessment. Nothing is sent yet. */
export const removeAssessmentParticipant = async (
  id: string,
  participantId: string,
): Promise<void> => {
  void id;
  void participantId;
};

/** Everyone who has finished the assessment. */
export const fetchAssessmentResults = async (
  assessmentId: string,
): Promise<AssessmentResult[]> => {
  void assessmentId;

  return [];
};

/** One person's attempt in full, or null when there is no such result. */
export const fetchAssessmentResult = async (
  assessmentId: string,
  resultId: string,
): Promise<AssessmentResultDetail | null> => {
  void assessmentId;
  void resultId;

  return null;
};

/** One of them, or null when there is no such assessment. */
export const fetchCreatedAssessment = async (
  id: string,
): Promise<AssessmentDetail | null> => {
  void id;

  return null;
};
