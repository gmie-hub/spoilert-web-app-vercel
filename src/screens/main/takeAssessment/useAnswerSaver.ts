"use client";

import { useCallback, useEffect, useRef } from "react";

import toast from "react-hot-toast";

import { saveAnswer } from "./takeAssessmentApi";

import type { TakeQuestion } from "./types";

// How long after the last keystroke a typed answer is saved.
const TYPING_PAUSE_MS = 800;

const SAVE_TOAST_ID = "assessment-answer-save";

// What the API stores: the option's text for a multiple choice, or what was
// typed.
const toApiAnswer = (question: TakeQuestion, value: string) =>
  question.type === "multiple-choice"
    ? (question.options.find((option) => option.id === value)?.text ?? "")
    : value.trim();

/**
 * Saves each answer to the attempt as it is given: a picked option at once, a
 * typed one when the typing pauses or the learner moves to another question.
 * One question's saves go one after another, so an older answer never lands
 * after a newer one. A failed save is said once and tried again by the next
 * save of that question, or by `saveAll` before the attempt is handed in. An
 * answer that is cleared isn't sent; there is nothing to save. `linkToken` is
 * the one the assessment's link brought, sent when no one is logged in.
 */
export const useAnswerSaver = (
  attemptId: string | null,
  linkToken: string | null,
) => {
  const attemptIdRef = useRef(attemptId);
  const linkTokenRef = useRef(linkToken);
  /** What should be on the server, by question id. */
  const latest = useRef(new Map<string, string>());
  /** What the server has confirmed, by question id. */
  const saved = useRef(new Map<string, string>());
  const timers = useRef(new Map<string, number>());
  const queues = useRef(new Map<string, Promise<void>>());

  useEffect(() => {
    attemptIdRef.current = attemptId;
    linkTokenRef.current = linkToken;
  }, [attemptId, linkToken]);

  const send = useCallback((questionId: string) => {
    window.clearTimeout(timers.current.get(questionId));
    timers.current.delete(questionId);

    const previous = queues.current.get(questionId) ?? Promise.resolve();
    const next = previous.then(async () => {
      const id = attemptIdRef.current;
      const answer = latest.current.get(questionId);

      if (!id || !answer || answer === saved.current.get(questionId)) return;

      try {
        await saveAnswer(id, questionId, answer, linkTokenRef.current);
        saved.current.set(questionId, answer);
      } catch (error) {
        toast.error(
          error instanceof Error && error.message
            ? error.message
            : "We couldn't save your answer.",
          { id: SAVE_TOAST_ID },
        );
      }
    });

    queues.current.set(questionId, next);
    return next;
  }, []);

  /** Called with every change to an answer. */
  const queue = useCallback(
    (question: TakeQuestion, value: string) => {
      latest.current.set(question.id, toApiAnswer(question, value));

      if (question.type === "multiple-choice") {
        void send(question.id);
        return;
      }

      window.clearTimeout(timers.current.get(question.id));
      timers.current.set(
        question.id,
        window.setTimeout(() => void send(question.id), TYPING_PAUSE_MS),
      );
    },
    [send],
  );

  /** Saves the typed answers still waiting for the pause. */
  const flushTyping = useCallback(() => {
    [...timers.current.keys()].forEach((questionId) => void send(questionId));
  }, [send]);

  /**
   * Saves every answer given (after a refresh this page no longer knows which
   * were saved) and says whether all of them are on the server.
   */
  const saveAll = useCallback(
    async (questions: TakeQuestion[], answers: Record<string, string>) => {
      questions.forEach((question) => {
        const value = answers[question.id];
        if (value !== undefined) {
          latest.current.set(question.id, toApiAnswer(question, value));
        }
      });

      await Promise.all([...latest.current.keys()].map(send));

      return [...latest.current].every(
        ([questionId, answer]) =>
          !answer || saved.current.get(questionId) === answer,
      );
    },
    [send],
  );

  /**
   * Waits for the question's saves so far, then says whether its latest
   * answer is on the server: not after a failed save, nor while a newer
   * answer is still on its way.
   */
  const whenSaved = useCallback(async (questionId: string) => {
    await queues.current.get(questionId);

    const answer = latest.current.get(questionId);
    return Boolean(answer) && saved.current.get(questionId) === answer;
  }, []);

  // Leaving the page mid-typing still saves what was typed.
  useEffect(() => () => flushTyping(), [flushTyping]);

  return { queue, flushTyping, saveAll, whenSaved };
};
