"use client";

import { useState } from "react";

import toast from "react-hot-toast";

import Button from "@spt/components/button";
import {
  type AssessmentQuestion,
  makeLocalId,
} from "@spt/store/createAssessmentStore";

import {
  MAX_POINTS_DIGITS,
  MAX_QUESTION_OPTIONS,
  MIN_QUESTION_OPTIONS,
  QUESTION_TYPES,
  QUESTION_TYPE_HINT,
  type QuestionType,
} from "./content";
import {
  Field,
  SelectInput,
  TextAreaInput,
  UnitInput,
} from "./formControls";
import { CheckIcon, InfoIcon, PlusCircleIcon, TrashIcon } from "./icons";
import PortalModal from "./PortalModal";

interface OptionDraft {
  id: string;
  text: string;
}

const blankOption = (): OptionDraft => ({ id: makeLocalId(), text: "" });

const startingOptions = () =>
  Array.from({ length: MIN_QUESTION_OPTIONS }, blankOption);

// One toast at a time, so pressing Save twice doesn't stack the same message.
const showProblem = (message: string) =>
  toast.error(message, { id: "assessment-question" });

interface OptionRowProps {
  index: number;
  option: OptionDraft;
  isCorrect: boolean;
  canRemove: boolean;
  onTextChange: (text: string) => void;
  onToggleCorrect: () => void;
  onRemove: () => void;
}

const OptionRow = ({
  index,
  option,
  isCorrect,
  canRemove,
  onTextChange,
  onToggleCorrect,
  onRemove,
}: OptionRowProps) => {
  const inputId = `question-option-${option.id}`;
  const number = index + 1;

  // Same rule as every other field (a darker border once it holds something);
  // the right answer also gets a warm tint and a label.
  let rowStyle = "border-gray-lightest bg-[#FBFBFB]";
  if (isCorrect) rowStyle = "border-gray-darkest bg-yellow-lighter/40";
  else if (option.text !== "") rowStyle = "border-gray-darkest bg-[#FBFBFB]";

  return (
    <Field id={inputId} label={`Option ${number}`}>
      <div
        className={`flex h-12 items-center gap-3 rounded-xl border px-4 transition-colors focus-within:border-gray-darkest ${rowStyle}`}
      >
        <button
          type="button"
          role="checkbox"
          aria-checked={isCorrect}
          aria-label={`Mark option ${number} as the correct answer`}
          onClick={onToggleCorrect}
          className={`relative flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border text-white transition-colors before:absolute before:-inset-2 before:content-[''] ${
            isCorrect ? "border-blue bg-blue" : "border-gray-light bg-white"
          }`}
        >
          {isCorrect && <CheckIcon size={12} strokeWidth={3} />}
        </button>

        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <input
            id={inputId}
            type="text"
            autoComplete="off"
            value={option.text}
            placeholder={`Enter option ${number}`}
            onChange={(event) => onTextChange(event.target.value)}
            className="h-5 w-full bg-transparent text-sm text-black outline-none placeholder:text-gray-light"
          />

          {isCorrect && (
            <span className="text-xs leading-4 text-green">Correct Answer</span>
          )}
        </div>

        {canRemove && (
          <button
            type="button"
            aria-label={`Remove option ${number}`}
            onClick={onRemove}
            className="shrink-0 text-red"
          >
            <TrashIcon size={16} />
          </button>
        )}
      </div>
    </Field>
  );
};

interface QuestionModalProps {
  /** The question being edited, or null to write a new one. */
  question: AssessmentQuestion | null;
  onSave: (question: AssessmentQuestion) => void;
  onClose: () => void;
}

// Rendered fresh each time it opens, so its fields start from the question
// being edited (or empty) without any resetting.
const QuestionModal = ({ question, onSave, onClose }: QuestionModalProps) => {
  const [type, setType] = useState<QuestionType | "">(question?.type ?? "");
  const [text, setText] = useState(question?.text ?? "");
  const [points, setPoints] = useState(question ? String(question.points) : "");
  // Both kinds keep their own answer, so switching the type back and forth
  // doesn't throw away what was typed for the other one.
  const [options, setOptions] = useState<OptionDraft[]>(() =>
    question?.type === "multiple-choice"
      ? question.options.map((option) => ({ ...option }))
      : startingOptions(),
  );
  const [correctId, setCorrectId] = useState<string | null>(
    question?.type === "multiple-choice" ? question.correctOptionId : null,
  );
  const [answer, setAnswer] = useState(
    question?.type === "fill-in-the-blank" ? question.answer : "",
  );

  const changeOption = (id: string, optionText: string) =>
    setOptions((current) =>
      current.map((option) =>
        option.id === id ? { ...option, text: optionText } : option,
      ),
    );

  const addOption = () =>
    setOptions((current) =>
      current.length >= MAX_QUESTION_OPTIONS
        ? current
        : [...current, blankOption()],
    );

  const removeOption = (id: string) => {
    setOptions((current) => current.filter((option) => option.id !== id));
    setCorrectId((current) => (current === id ? null : current));
  };

  const handleSave = () => {
    const questionText = text.trim();
    const pointsValue = Number(points);

    if (!type) {
      showProblem("Select your question type.");
      return;
    }
    if (!questionText) {
      showProblem("Enter your question.");
      return;
    }
    if (!(pointsValue > 0)) {
      showProblem("Enter how many points this question is worth.");
      return;
    }

    const base = {
      id: question?.id ?? makeLocalId(),
      text: questionText,
      points: pointsValue,
    };

    if (type === "fill-in-the-blank") {
      const correctAnswer = answer.trim();

      if (!correctAnswer) {
        showProblem("Enter the answer to the question.");
        return;
      }

      onSave({ ...base, type, answer: correctAnswer });
      return;
    }

    if (options.some((option) => option.text.trim() === "")) {
      showProblem("Fill in every option, or remove the ones you don't need.");
      return;
    }
    if (!correctId) {
      showProblem("Select the correct answer to the question.");
      return;
    }

    onSave({
      ...base,
      type,
      options: options.map((option) => ({
        id: option.id,
        text: option.text.trim(),
      })),
      correctOptionId: correctId,
    });
  };

  return (
    <PortalModal
      title={question ? "Edit Question" : "Add Questions"}
      onClose={onClose}
    >
      <div className="flex flex-col gap-6">
        <div>
          <Field id="question-type" label="Question Type">
            <SelectInput
              id="question-type"
              value={type}
              onChange={setType}
              options={QUESTION_TYPES}
              placeholder="Select your question type"
            />
          </Field>

          <p className="mt-2 flex items-center gap-2 text-sm leading-normal text-black">
            <InfoIcon size={16} className="shrink-0 text-gray" />
            {QUESTION_TYPE_HINT}
          </p>
        </div>

        <Field id="question-text" label="Question">
          <TextAreaInput
            id="question-text"
            value={text}
            onChange={setText}
            placeholder="Enter your question"
            height="h-[118px]"
          />
        </Field>

        <Field id="question-points" label="Points">
          <UnitInput
            id="question-points"
            value={points}
            onChange={setPoints}
            placeholder="How many points is this question?"
            unit="Pts"
            joinUnit
            maxLength={MAX_POINTS_DIGITS}
          />
        </Field>

        {type === "multiple-choice" && (
          <>
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-base font-medium text-black">Options</span>

                <button
                  type="button"
                  onClick={addOption}
                  disabled={options.length >= MAX_QUESTION_OPTIONS}
                  className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-gray-lightest px-3 text-sm font-semibold text-blue transition-colors enabled:hover:bg-blue-lightest disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <PlusCircleIcon size={20} />
                  Add Option
                </button>
              </div>

              <p className="text-sm leading-normal text-gray">
                After adding your options, select the correct answer to the
                question
              </p>
            </div>

            {options.map((option, index) => (
              <OptionRow
                key={option.id}
                index={index}
                option={option}
                isCorrect={option.id === correctId}
                canRemove={options.length > MIN_QUESTION_OPTIONS}
                onTextChange={(optionText) => changeOption(option.id, optionText)}
                onToggleCorrect={() =>
                  setCorrectId((current) =>
                    current === option.id ? null : option.id,
                  )
                }
                onRemove={() => removeOption(option.id)}
              />
            ))}
          </>
        )}

        {type === "fill-in-the-blank" && (
          <Field id="question-answer" label="Enter the Answer">
            <TextAreaInput
              id="question-answer"
              value={answer}
              onChange={setAnswer}
              placeholder="Enter the answer to the question here"
              height="h-[118px]"
            />
          </Field>
        )}

        <Button className="w-full" onClick={handleSave}>
          Save
        </Button>
      </div>
    </PortalModal>
  );
};

export default QuestionModal;
