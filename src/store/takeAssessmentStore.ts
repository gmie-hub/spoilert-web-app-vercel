import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type {
  AssessmentOutcome,
  TakeQuestion,
} from "@spt/screens/main/takeAssessment/types";

/** The attempt a learner is in the middle of. */
export interface Attempt {
  assessmentId: string;
  attemptId: string;
  /**
   * The token the assessment's link brought (`?token=`), for the questions
   * page's requests when no one is logged in.
   */
  linkToken: string | null;
  title: string;
  organization: string | null;
  /** ISO. When the clock stops; null when there's no limit. */
  endsAt: string | null;
  /** ISO. When it was started on this page, for the time spent. */
  startedAt: string;
  /**
   * Handed in, though its result couldn't be read yet; trying again only
   * reads the result.
   */
  submitted?: boolean;
  /** In the order they are asked. */
  questions: TakeQuestion[];
  /** A question's id → the option id picked, or the text typed. */
  answers: Record<string, string>;
  /** 0-based index of the question on screen. */
  current: number;
}

export interface FinishedAttempt extends AssessmentOutcome {
  assessmentId: string;
  title: string;
}

interface TakeAssessmentState {
  attempt: Attempt | null;
  /** The result of the attempt just handed in, for the result page. */
  outcome: FinishedAttempt | null;
  begin: (attempt: Omit<Attempt, "answers" | "current" | "startedAt">) => void;
  /** The link was opened again, with this token, while the attempt is under way. */
  setLinkToken: (linkToken: string) => void;
  setAnswer: (questionId: string, value: string) => void;
  goTo: (index: number) => void;
  markSubmitted: () => void;
  /** Ends the attempt and keeps its result. */
  finish: (outcome: FinishedAttempt) => void;
  clear: () => void;
}

// Held per browser tab, so a refresh keeps the answers and the clock without
// the attempt outliving the tab.
export const useTakeAssessmentStore = create<TakeAssessmentState>()(
  persist(
    (set) => ({
      attempt: null,
      outcome: null,
      begin: (attempt) =>
        set({
          attempt: {
            ...attempt,
            answers: {},
            current: 0,
            startedAt: new Date().toISOString(),
          },
          outcome: null,
        }),
      setLinkToken: (linkToken) =>
        set((state) =>
          state.attempt ? { attempt: { ...state.attempt, linkToken } } : {},
        ),
      setAnswer: (questionId, value) =>
        set((state) =>
          state.attempt
            ? {
                attempt: {
                  ...state.attempt,
                  answers: { ...state.attempt.answers, [questionId]: value },
                },
              }
            : {},
        ),
      goTo: (index) =>
        set((state) =>
          state.attempt ? { attempt: { ...state.attempt, current: index } } : {},
        ),
      markSubmitted: () =>
        set((state) =>
          state.attempt ? { attempt: { ...state.attempt, submitted: true } } : {},
        ),
      finish: (outcome) => set({ attempt: null, outcome }),
      clear: () => set({ attempt: null, outcome: null }),
    }),
    {
      name: "take-assessment-attempt",
      version: 1,
      storage: createJSONStorage(() => window.sessionStorage),
    },
  ),
);

/** Whether the learner has put anything down for the question. */
export const isAnswered = (attempt: Attempt, questionId: string) =>
  (attempt.answers[questionId] ?? "").trim() !== "";

export default useTakeAssessmentStore;
