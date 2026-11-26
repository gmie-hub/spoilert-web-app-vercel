"use client";

import { useId } from "react";

import {
  Field,
  TextAreaInput,
} from "@spt/screens/main/assessmentPortal/formControls";

import type { TakeQuestion } from "./types";

interface QuestionBodyProps {
  question: TakeQuestion;
  /** The option id picked, or the text typed; empty until they answer. */
  answer: string;
  onAnswer: (value: string) => void;
}

// The question in its tinted box, and the way to answer it: the options as a
// list of radio rows, or an answer box for a fill-in-the-blank. Long text wraps
// rather than widening the page.
const QuestionBody = ({ question, answer, onAnswer }: QuestionBodyProps) => {
  const inputId = useId();

  return (
    <>
      <p className="mt-6 whitespace-pre-line break-words rounded-xl bg-blue-lightest px-4 py-4 text-sm leading-6 text-black sm:text-base">
        {question.text}
      </p>

      {question.type === "multiple-choice" ? (
        <div
          role="radiogroup"
          aria-label="Choose an answer"
          className="mt-6 flex flex-col gap-3 sm:gap-6"
        >
          {question.options.map((option) => {
            const selected = answer === option.id;

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onAnswer(option.id)}
                className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm leading-5 transition-colors sm:text-base ${
                  selected
                    ? "border-blue bg-blue-cool text-black"
                    : "border-gray-lightest bg-[#FBFBFB] text-gray hover:border-gray-light"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    selected ? "border-blue" : "border-gray-light"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      selected ? "bg-blue" : "bg-transparent"
                    }`}
                  />
                </span>

                <span className="min-w-0 break-words">{option.text}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-6">
          <Field id={inputId} label="Answer">
            <TextAreaInput
              id={inputId}
              value={answer}
              onChange={onAnswer}
              placeholder="Type in your answer here"
              height="h-[88px]"
            />
          </Field>
        </div>
      )}
    </>
  );
};

export default QuestionBody;
