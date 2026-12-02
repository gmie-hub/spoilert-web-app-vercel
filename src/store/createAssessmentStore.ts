import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type {
  AssessmentAccess,
  AssessmentType,
} from "@spt/screens/main/assessmentPortal/content";
import { defaultInfoFieldLabels } from "@spt/screens/main/assessmentPortal/overviewFields";

/** One detail the creator can ask each participant to fill in. */
export interface InfoField {
  id: string;
  label: string;
  selected: boolean;
  /** Added by the creator rather than offered by default, so it can be removed. */
  custom: boolean;
}

export interface AssessmentOverview {
  title: string;
  /**
   * Answers to the questions the chosen type adds (company, course code,
   * training name…), keyed by the field's `key` in the portal's content.
   */
  details: Record<string, string>;
  description: string;
  instruction: string;
  /** Whole minutes, kept as digits while the creator types. */
  timeLimit: string;
  /** yyyy-mm-dd, as a date input gives it. */
  expiryDate: string;
  /** HH:mm (24 hour), as a time input gives it. */
  expiryTime: string;
  requestInfo: boolean;
  infoFields: InfoField[];
}

export interface QuestionOption {
  id: string;
  text: string;
}

interface QuestionBase {
  id: string;
  text: string;
  /** Whole points the question is worth. */
  points: number;
}

export interface MultipleChoiceQuestion extends QuestionBase {
  type: "multiple-choice";
  options: QuestionOption[];
  /** The id of the one option that is the right answer. */
  correctOptionId: string;
}

export interface FillInTheBlankQuestion extends QuestionBase {
  type: "fill-in-the-blank";
  answer: string;
}

export type AssessmentQuestion = MultipleChoiceQuestion | FillInTheBlankQuestion;

/** Someone invited to take a private assessment. */
export interface Participant {
  id: string;
  name: string;
  email: string;
}

/**
 * How far a Publish got. Publishing is several requests (see
 * `publishAssessment.ts`), so one can fail after the assessment already exists
 * on the server; this lets the next try carry on from there.
 */
export interface PublishProgress {
  assessmentId: string;
  /** When it was scheduled to go live, as sent; null when published straight away. */
  premiere: { date: string; time: string } | null;
  /** Who it was created for, as sent. */
  accessibility: AssessmentAccess;
  questionsSent: boolean;
  /** Only a private assessment has participants to send. */
  participantsSent: boolean;
  /**
   * Its status set to "published" (live, or live at its premiere). Done last,
   * so it only goes live once everything else is in.
   */
  statusSent: boolean;
}

/** An assessment that already exists, loaded in to be edited. */
export interface LoadedAssessment {
  id: string;
  type: AssessmentType;
  overview: AssessmentOverview;
  questions: AssessmentQuestion[];
  access: AssessmentAccess;
  participants: Participant[];
}

interface CreateAssessmentDraftState {
  /** 0-based index of the step the creator is on. */
  step: number;
  /** The id of the assessment being edited; null when making a new one. */
  editingId: string | null;
  /** Set once Publish has created the assessment on the server. */
  published: PublishProgress | null;
  type: AssessmentType | null;
  overview: AssessmentOverview;
  /** In the order they will be asked. */
  questions: AssessmentQuestion[];
  /** Null until the creator has chosen who can take the assessment. */
  access: AssessmentAccess | null;
  /**
   * Kept even while the assessment is public, so switching back to private
   * brings the list back; only a private assessment uses it.
   */
  participants: Participant[];
  setStep: (step: number) => void;
  setPublished: (published: PublishProgress) => void;
  setType: (type: AssessmentType) => void;
  updateOverview: (patch: Partial<AssessmentOverview>) => void;
  addQuestion: (question: AssessmentQuestion) => void;
  /** Replaces the question that has the same id, keeping its place in the list. */
  updateQuestion: (question: AssessmentQuestion) => void;
  removeQuestion: (id: string) => void;
  setAccess: (access: AssessmentAccess | null) => void;
  addParticipants: (participants: Participant[]) => void;
  /** Replaces the participant that has the same id, keeping their place. */
  updateParticipant: (participant: Participant) => void;
  removeParticipant: (id: string) => void;
  /** Replaces the draft with an existing assessment, opened at the Overview. */
  loadAssessment: (assessment: LoadedAssessment) => void;
  reset: () => void;
}

export const makeInfoFieldId = (label: string) =>
  label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");

// crypto.randomUUID only exists on secure origins, and this id is only ever
// compared with the others in one draft, so a random string is enough.
export const makeLocalId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const initialOverview: AssessmentOverview = {
  title: "",
  details: {},
  description: "",
  instruction: "",
  timeLimit: "",
  expiryDate: "",
  expiryTime: "",
  requestInfo: false,
  infoFields: [],
};

export const useCreateAssessmentStore = create<CreateAssessmentDraftState>()(
  persist(
    (set) => ({
      step: 0,
      editingId: null,
      published: null,
      type: null,
      overview: initialOverview,
      questions: [],
      access: null,
      participants: [],
      setStep: (step) => set({ step }),
      setPublished: (published) => set({ published }),
      // The default details depend on the type, so picking a different type
      // swaps them while keeping any the creator added themselves.
      setType: (type) =>
        set((state) => {
          if (state.type === type) return {};

          const defaults: InfoField[] = defaultInfoFieldLabels(type).map(
            (label) => ({
              id: makeInfoFieldId(label),
              label,
              selected: true,
              custom: false,
            }),
          );
          const custom = state.overview.infoFields.filter(
            (field) => field.custom,
          );

          return {
            type,
            overview: { ...state.overview, infoFields: [...defaults, ...custom] },
          };
        }),
      updateOverview: (patch) =>
        set((state) => ({ overview: { ...state.overview, ...patch } })),
      addQuestion: (question) =>
        set((state) => ({ questions: [...state.questions, question] })),
      updateQuestion: (question) =>
        set((state) => ({
          questions: state.questions.map((existing) =>
            existing.id === question.id ? question : existing,
          ),
        })),
      removeQuestion: (id) =>
        set((state) => ({
          questions: state.questions.filter((question) => question.id !== id),
        })),
      setAccess: (access) => set({ access }),
      addParticipants: (participants) =>
        set((state) => ({
          participants: [...state.participants, ...participants],
        })),
      updateParticipant: (participant) =>
        set((state) => ({
          participants: state.participants.map((existing) =>
            existing.id === participant.id ? participant : existing,
          ),
        })),
      removeParticipant: (id) =>
        set((state) => ({
          participants: state.participants.filter(
            (participant) => participant.id !== id,
          ),
        })),
      loadAssessment: (assessment) =>
        set({
          step: 1,
          editingId: assessment.id,
          published: null,
          type: assessment.type,
          overview: assessment.overview,
          questions: assessment.questions,
          access: assessment.access,
          participants: assessment.participants,
        }),
      reset: () =>
        set({
          step: 0,
          editingId: null,
          published: null,
          type: null,
          overview: initialOverview,
          questions: [],
          access: null,
          participants: [],
        }),
    }),
    {
      name: "create-assessment-draft",
      version: 8,
      storage: createJSONStorage(() => window.sessionStorage),
      // Drafts saved by an older version are brought up to date one version at
      // a time, so none of them reaches the pages in a shape they don't expect.
      migrate: (persisted, version) => {
        let draft = persisted as CreateAssessmentDraftState;

        // Version 0 kept the job questions as three top-level fields.
        if (version < 1) {
          const {
            company = "",
            jobRole = "",
            department = "",
            ...overview
          } = draft.overview as AssessmentOverview &
            Record<"company" | "jobRole" | "department", string | undefined>;

          draft = {
            ...draft,
            overview: { ...overview, details: { company, jobRole, department } },
          };
        }

        // Version 2 added the questions.
        if (version < 2) draft = { ...draft, questions: [] };

        // Version 3 added who can access the assessment, and the participants.
        if (version < 3) draft = { ...draft, access: null, participants: [] };

        // Version 4 added editing an existing assessment.
        if (version < 4) draft = { ...draft, editingId: null };

        // Version 7 notes how far a Publish got. Versions 5 and 6 (never
        // released) kept part of it as `createdId` and `questionsSent`.
        if (version < 7) {
          const { createdId, questionsSent, ...rest } =
            draft as CreateAssessmentDraftState & {
              createdId?: string | null;
              questionsSent?: boolean;
            };

          draft = {
            ...rest,
            published: createdId
              ? {
                  assessmentId: createdId,
                  premiere: null,
                  accessibility: rest.access ?? "public",
                  questionsSent: Boolean(questionsSent),
                  participantsSent: false,
                  statusSent: false,
                }
              : null,
          };
        }

        // Version 8 publishes the assessment as a last step. One created
        // before it was never published, so that step is still to do.
        if (version < 8 && draft.published) {
          draft = { ...draft, published: { ...draft.published, statusSent: false } };
        }

        return draft;
      },
    },
  ),
);

export default useCreateAssessmentStore;
