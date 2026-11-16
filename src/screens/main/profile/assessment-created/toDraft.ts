import { defaultInfoFieldLabels } from "@spt/screens/main/assessmentPortal/overviewFields";
import {
  type InfoField,
  type LoadedAssessment,
  makeInfoFieldId,
} from "@spt/store/createAssessmentStore";

import type { AssessmentDetail } from "./types";

const pad = (value: number) => String(value).padStart(2, "0");

// The extra details the assessment asks for: the ones the type offers by
// default, ticked or not as they were, then any the creator added themselves.
const toInfoFields = (assessment: AssessmentDetail): InfoField[] => {
  const requested = new Set(assessment.requestedInfo.map(makeInfoFieldId));

  const defaults = defaultInfoFieldLabels(assessment.type).map((label) => ({
    id: makeInfoFieldId(label),
    label,
    selected: requested.has(makeInfoFieldId(label)),
    custom: false,
  }));
  const offered = new Set(defaults.map((field) => field.id));

  const added = assessment.requestedInfo
    .filter((label) => !offered.has(makeInfoFieldId(label)))
    .map((label) => ({
      id: makeInfoFieldId(label),
      label,
      selected: true,
      custom: true,
    }));

  return [...defaults, ...added];
};

/**
 * An assessment as the create flow holds it, so it can be edited there. The
 * expiry becomes the date and time inputs the Overview step uses, in the
 * creator's own timezone.
 */
export const assessmentToDraft = (
  assessment: AssessmentDetail,
): LoadedAssessment => {
  const expiry = assessment.expiresAt ? new Date(assessment.expiresAt) : null;

  return {
    id: assessment.id,
    type: assessment.type,
    overview: {
      title: assessment.title,
      details: { ...assessment.details },
      description: assessment.description,
      instruction: assessment.instruction,
      timeLimit:
        assessment.timeLimitMinutes > 0
          ? String(assessment.timeLimitMinutes)
          : "",
      expiryDate: expiry
        ? `${expiry.getFullYear()}-${pad(expiry.getMonth() + 1)}-${pad(expiry.getDate())}`
        : "",
      expiryTime: expiry
        ? `${pad(expiry.getHours())}:${pad(expiry.getMinutes())}`
        : "",
      requestInfo: assessment.requestedInfo.length > 0,
      infoFields: toInfoFields(assessment),
    },
    questions: assessment.questions,
    access: assessment.access,
    // The draft only needs who they are, not how far they have got.
    participants: assessment.participants.map(({ id, name, email }) => ({
      id,
      name,
      email,
    })),
  };
};
