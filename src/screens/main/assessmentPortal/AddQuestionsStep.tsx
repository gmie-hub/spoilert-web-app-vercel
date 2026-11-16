"use client";

import { useState } from "react";

import Image from "next/image";

import EmptyImage from "@spt/assets/icons/Empty Image.svg";
import Button from "@spt/components/button";
import DeleteConfirmationModal from "@spt/components/deleteConfirmationModal";
import {
  type AssessmentQuestion,
  useCreateAssessmentStore,
} from "@spt/store/createAssessmentStore";

import { questionListLabel } from "./content";
import { PencilIcon, PlusIcon, TrashIcon } from "./icons";
import QuestionModal from "./QuestionModal";
import StepHeading from "./StepHeading";

interface AddQuestionsStepProps {
  typeLabel: string;
  onPrevious: () => void;
  onContinue: () => void;
}

const AddQuestionsStep = ({
  typeLabel,
  onPrevious,
  onContinue,
}: AddQuestionsStepProps) => {
  const questions = useCreateAssessmentStore((state) => state.questions);
  const addQuestion = useCreateAssessmentStore((state) => state.addQuestion);
  const updateQuestion = useCreateAssessmentStore(
    (state) => state.updateQuestion,
  );
  const removeQuestion = useCreateAssessmentStore(
    (state) => state.removeQuestion,
  );

  // `editor` is open while the add/edit form is showing; its question is the
  // one being edited, or null for a new one.
  const [editor, setEditor] = useState<{
    question: AssessmentQuestion | null;
  } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleSave = (saved: AssessmentQuestion) => {
    if (editor?.question) updateQuestion(saved);
    else addQuestion(saved);

    setEditor(null);
  };

  const handleConfirmDelete = () => {
    if (deleteId) removeQuestion(deleteId);
    setDeleteId(null);
  };

  return (
    <>
      {questions.length === 0 ? (
        <>
          <StepHeading title="Add Questions" typeLabel={typeLabel} />

          <div className="mt-4 flex flex-col items-center text-center">
            <Image
              src={EmptyImage}
              alt=""
              width={133}
              height={158}
              unoptimized
              aria-hidden="true"
            />

            <h3 className="mt-5 text-xl font-semibold text-black">
              No Question Has Been Added Yet
            </h3>
            <p className="mt-5 text-base leading-6 text-gray">
              Add questions to create your assessment
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-4">
            <Button
              className="w-full"
              onClick={() => setEditor({ question: null })}
            >
              Add Questions
            </Button>

            {/* The outline style adds a 1px border each side; trimming the
                padding keeps this button the same 48px height as the one
                above. */}
            <Button
              variant="outline"
              className="w-full py-[11px]!"
              onClick={onPrevious}
            >
              Previous
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-black">Questions</h2>

            <Button
              className="shrink-0 gap-2! px-5!"
              iconLeft={<PlusIcon size={20} className="block" />}
              onClick={() => setEditor({ question: null })}
            >
              Add Question
            </Button>
          </div>

          <ul>
            {questions.map((question, index) => (
              <li
                key={question.id}
                className="flex items-start justify-between gap-4 border-b border-gray-lightest pb-2 pt-6"
              >
                <div className="min-w-0">
                  <p className="whitespace-pre-line break-words text-base font-medium leading-6 text-black">
                    {`Q${index + 1}. ${question.text} (${question.points}pts)`}
                  </p>
                  <p className="mt-2 text-sm leading-5 text-gray-darker">
                    {questionListLabel(question.type)}
                  </p>
                </div>

                <div className="flex h-6 shrink-0 items-center gap-4">
                  <button
                    type="button"
                    aria-label={`Delete question ${index + 1}`}
                    onClick={() => setDeleteId(question.id)}
                    className="text-red transition-opacity hover:opacity-70"
                  >
                    <TrashIcon size={20} className="block" />
                  </button>

                  <button
                    type="button"
                    aria-label={`Edit question ${index + 1}`}
                    onClick={() => setEditor({ question })}
                    className="text-gray-darkest transition-opacity hover:opacity-70"
                  >
                    <PencilIcon size={20} className="block" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-col gap-4">
            <Button className="w-full" onClick={onContinue}>
              Save And Continue
            </Button>

            <Button
              variant="outline"
              className="w-full py-[11px]!"
              onClick={onPrevious}
            >
              Previous
            </Button>
          </div>
        </>
      )}

      {editor && (
        <QuestionModal
          key={editor.question?.id ?? "new"}
          question={editor.question}
          onSave={handleSave}
          onClose={() => setEditor(null)}
        />
      )}

      <DeleteConfirmationModal
        open={deleteId !== null}
        title="Are You Sure You Want To Delete This Question?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </>
  );
};

export default AddQuestionsStep;
