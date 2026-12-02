import { assessmentIntroPath } from "@spt/screens/main/home/assessments/paths";
import type { PublishProgress } from "@spt/store/createAssessmentStore";

// What a Publish that went part of the way means for the creator. The
// assessment already exists on the server, so they're told plainly what was
// saved, what wasn't, and what to do; the parts that were saved can't be
// changed here (there's no endpoint for changing an assessment yet), so the
// steps for them are skipped.

export const TYPE_STEP = 0;
export const OVERVIEW_STEP = 1;
export const QUESTIONS_STEP = 2;
export const PARTICIPANTS_STEP = 3;
export const REVIEW_STEP = 4;

type PendingPublishStep = "questions" | "participants" | "status";

// What's still to send; null when nothing has been created yet, or when it all
// went through.
const pendingPublishStep = (
  published: PublishProgress | null,
): PendingPublishStep | null => {
  if (!published) return null;
  if (!published.questionsSent) return "questions";
  if (published.accessibility === "private" && !published.participantsSent) {
    return "participants";
  }
  if (!published.statusSent) return "status";
  return null;
};

/** Every request went through. */
export const isFullyPublished = (published: PublishProgress | null) =>
  published !== null && pendingPublishStep(published) === null;

/** Whether a step's part is already on the server, so it can't be changed here. */
export const isStepSaved = (
  published: PublishProgress | null,
  step: number,
) => {
  if (!published) return false;
  if (step === TYPE_STEP || step === OVERVIEW_STEP) return true;
  if (step === QUESTIONS_STEP) return published.questionsSent;
  if (step === PARTICIPANTS_STEP) {
    return published.accessibility === "public" || published.participantsSent;
  }
  return false;
};

export interface PendingCopy {
  heading: string;
  body: string;
  /** Which parts are saved, and so can't be changed. */
  saved: string;
  /** What's missing, to end "“Title” was created, but …". */
  missing: string;
  retry: string;
  retrying: string;
}

const PENDING_COPY: Record<"questions" | "participants", PendingCopy> = {
  questions: {
    heading: "Your assessment was created, but its questions weren't saved",
    body: "It won't go live until they are, so no one can take it yet. Check your questions, then try again. Your assessment won't be created a second time.",
    saved: "Its type and overview are already saved, so they can't be changed here.",
    missing: "its questions weren't saved",
    retry: "Save Questions Again",
    retrying: "Saving Questions...",
  },
  participants: {
    heading: "Your assessment is saved, but its participants weren't added",
    body: "It won't go live until they are, so no one can take it yet. Check the list, then try again. Nothing else will be sent a second time.",
    saved:
      "Its type, overview and questions are already saved, so only the participants can be changed here.",
    missing: "its participants weren't added",
    retry: "Add Participants Again",
    retrying: "Adding Participants...",
  },
};

// The last step makes it live, so it's worded as the creator chose: published
// straight away, or scheduled for a premiere.
const STATUS_SAVED =
  "Everything in it is already saved, so it can't be changed here.";

const STATUS_COPY: Record<"publish" | "schedule", PendingCopy> = {
  publish: {
    heading: "Your assessment is saved, but it isn't published yet",
    body: "Everything in it was saved, but publishing it didn't go through, so no one can take it yet. Try again; nothing else will be sent a second time.",
    saved: STATUS_SAVED,
    missing: "it wasn't published",
    retry: "Publish Again",
    retrying: "Publishing...",
  },
  schedule: {
    heading: "Your assessment is saved, but it isn't scheduled yet",
    body: "Everything in it was saved, but scheduling it didn't go through, so it won't go live at its premiere. Try again; nothing else will be sent a second time.",
    saved: STATUS_SAVED,
    missing: "it wasn't scheduled",
    retry: "Schedule Again",
    retrying: "Scheduling...",
  },
};

/**
 * What the creator is told about a Publish that went part of the way; null
 * when there's none (nothing created yet, or it all went through).
 */
export const pendingPublishCopy = (
  published: PublishProgress | null,
): PendingCopy | null => {
  const pending = pendingPublishStep(published);

  if (!pending || !published) return null;
  if (pending !== "status") return PENDING_COPY[pending];
  return STATUS_COPY[published.premiere ? "schedule" : "publish"];
};

/** Where anyone can open the assessment. */
export const assessmentLink = (assessmentId: string) =>
  typeof window === "undefined"
    ? null
    : `${window.location.origin}${assessmentIntroPath(assessmentId)}`;
