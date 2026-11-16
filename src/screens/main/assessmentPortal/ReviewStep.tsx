"use client";

import { type ReactNode, useEffect, useState } from "react";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import Button from "@spt/components/button";
import { assessmentPath } from "@spt/screens/main/profile/assessment-created/paths";
import { useRefreshCreatedAssessments } from "@spt/screens/main/profile/assessment-created/useAssessments";
import { useCreateAssessmentStore } from "@spt/store/createAssessmentStore";

import { ASSESSMENT_PORTAL_PATH, questionListLabel } from "./content";
import { formatDate, formatTime } from "./formatters";
import { PencilIcon } from "./icons";
import { getReviewRows } from "./overviewFields";
import {
  type Premiere,
  type PublishResult,
  publishAssessment,
} from "./publishAssessment";
import PublishSuccessModal from "./PublishSuccessModal";
import SchedulePremiereModal from "./SchedulePremiereModal";
import StepHeading from "./StepHeading";

// The steps an Edit or Change button sends the creator back to.
const TYPE_STEP = 0;
const OVERVIEW_STEP = 1;
const QUESTIONS_STEP = 2;
const PARTICIPANTS_STEP = 3;

interface ReviewStepProps {
  typeLabel: string;
  onEdit: (step: number) => void;
}

// What the success modal needs once the assessment is out: a premiere only
// when it was scheduled.
interface Outcome extends PublishResult {
  premiere: Premiere | null;
}

interface ReviewItem {
  label: string;
  value: string;
  /** Instructions are set in bold, so they stand out from the description. */
  strong?: boolean;
}

const EditButton = ({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="flex h-8 shrink-0 items-center gap-2 rounded-xl bg-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
  >
    <PencilIcon size={16} />
    {label}
  </button>
);

// A tinted box with a small label over its value and an edit button beside it.
const SummaryBox = ({
  label,
  value,
  action,
}: {
  label: string;
  value: string;
  action: ReactNode;
}) => (
  <div className="flex items-end justify-between gap-3 rounded-xl bg-blue-lightest px-3 py-3">
    <div className="min-w-0">
      <p className="text-xs leading-[18px] text-gray">{label}</p>
      <p className="mt-2 text-base font-semibold leading-6 text-black">
        {value}
      </p>
    </div>

    {action}
  </div>
);

// The same tint as a heading above a block of rows.
const SectionBar = ({ title, action }: { title: string; action: ReactNode }) => (
  <div className="flex h-12 items-center justify-between gap-3 rounded-xl bg-blue-lightest px-3">
    <h3 className="text-base font-semibold text-blue">{title}</h3>
    {action}
  </div>
);

const ReviewField = ({ label, value, strong = false }: ReviewItem) => (
  <div className="min-w-0">
    <p className="text-xs leading-[18px] text-gray-light">{label}</p>
    <p
      className={`mt-3 whitespace-pre-line break-words text-base leading-6 text-black ${
        strong ? "font-semibold" : ""
      }`}
    >
      {value}
    </p>
  </div>
);

// One or two fields with a line under them. Two share the row, the first
// taking the wider column.
const ReviewRow = ({ items }: { items: ReviewItem[] }) => (
  <div
    className={`border-b border-gray-lightest py-4 ${
      items.length > 1 ? "grid grid-cols-[3fr_2fr] gap-x-4" : ""
    }`}
  >
    {items.map((item) => (
      <ReviewField key={item.label} {...item} />
    ))}
  </div>
);

const ReviewStep = ({ typeLabel, onEdit }: ReviewStepProps) => {
  const router = useRouter();
  const refreshCreatedAssessments = useRefreshCreatedAssessments();

  const editingId = useCreateAssessmentStore((state) => state.editingId);
  const type = useCreateAssessmentStore((state) => state.type);
  const overview = useCreateAssessmentStore((state) => state.overview);
  const questions = useCreateAssessmentStore((state) => state.questions);
  const access = useCreateAssessmentStore((state) => state.access);
  const participants = useCreateAssessmentStore((state) => state.participants);

  const [scheduling, setScheduling] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  // Once published or scheduled the draft has done its job, so it's cleared
  // when this page is left. Clearing it when "Done" is pressed would flash the
  // first step for a moment, because this page is still showing until the next
  // one is ready.
  useEffect(
    () => () => {
      if (outcome) useCreateAssessmentStore.getState().reset();
    },
    [outcome],
  );

  const detail = (key: string) => (overview.details[key] ?? "").trim();

  const overviewRows: ReviewItem[][] = [
    [{ label: "Assessment Title", value: overview.title }],
    // A row of the type's own questions; any left blank (an optional
    // department) is left out rather than shown empty.
    ...(type ? getReviewRows(type) : []).map((row) =>
      row.map((field) => ({
        label: field.reviewLabel ?? field.label,
        value: detail(field.key),
      })),
    ),
    [{ label: "Description", value: overview.description }],
    [{ label: "Instruction", value: overview.instruction, strong: true }],
    [{ label: "Time Limit", value: `${overview.timeLimit} Minutes` }],
    [
      { label: "Expiry Date", value: formatDate(overview.expiryDate) },
      { label: "Expiry Time", value: formatTime(overview.expiryTime) },
    ],
    [
      {
        label: "Additional Information Requested",
        value: overview.requestInfo
          ? overview.infoFields
              .filter((field) => field.selected)
              .map((field) => field.label)
              .join(", ")
          : "",
      },
    ],
  ]
    .map((row) => row.filter((item) => item.value.trim() !== ""))
    .filter((row) => row.length > 0);

  const participantsText =
    participants.length === 0
      ? "No participants added"
      : `${participants.length} Participant${
          participants.length === 1 ? "" : "s"
        } added`;

  // Publishes straight away, or schedules it when given a premiere.
  const submit = async (premiere: Premiere | null) => {
    setSubmitting(true);

    try {
      const { link } = await publishAssessment(premiere ?? undefined);

      setOutcome({ link, premiere });
      setScheduling(false);
      refreshCreatedAssessments();
    } catch {
      toast.error(
        `We couldn't ${
          premiere ? "schedule" : "publish"
        } your assessment. Please try again.`,
        { id: "assessment-publish" },
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <StepHeading title="Assessment Review" />

      <div className="mt-6 flex flex-col gap-6">
        <SummaryBox
          label="Assessment Type"
          value={typeLabel}
          action={
            <EditButton label="Change" onClick={() => onEdit(TYPE_STEP)} />
          }
        />

        <section>
          <SectionBar
            title="Overview"
            action={
              <EditButton label="Edit" onClick={() => onEdit(OVERVIEW_STEP)} />
            }
          />

          <div className="mt-2">
            {overviewRows.map((items) => (
              <ReviewRow key={items[0].label} items={items} />
            ))}
          </div>
        </section>

        {/* Only a private assessment has a list of people to review. */}
        {access === "private" && (
          <SummaryBox
            label="Participants"
            value={participantsText}
            action={
              <EditButton
                label="Edit"
                onClick={() => onEdit(PARTICIPANTS_STEP)}
              />
            }
          />
        )}

        <section>
          <SectionBar
            title="Questions"
            action={
              <EditButton label="Edit" onClick={() => onEdit(QUESTIONS_STEP)} />
            }
          />

          <ul className="mt-2">
            {questions.map((question, index) => (
              <li
                key={question.id}
                className="border-b border-gray-lightest py-4"
              >
                <p className="whitespace-pre-line break-words text-sm font-medium leading-5 text-black">
                  {`Q${index + 1}. ${question.text} (${question.points}pts)`}
                </p>
                <p className="mt-3 text-xs leading-[18px] text-gray-darker">
                  {questionListLabel(question.type)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <div>
          <div className="flex flex-col gap-4">
            <Button
              className="w-full disabled:opacity-40"
              disabled={submitting}
              onClick={() => submit(null)}
            >
              {submitting && !scheduling ? "Publishing..." : "Publish Assessment"}
            </Button>

            <Button
              variant="outline"
              className="w-full py-[11px]! disabled:opacity-40"
              disabled={submitting}
              onClick={() => setScheduling(true)}
            >
              Schedule Premiere
            </Button>
          </div>

          {/* Saving a draft has no design yet. */}
          <button
            type="button"
            onClick={() => toast("Saving to draft is coming soon.")}
            className="mx-auto mt-7 block text-sm font-semibold text-blue underline underline-offset-2"
          >
            Save To Draft
          </button>
        </div>
      </div>

      {scheduling && !outcome && (
        <SchedulePremiereModal
          expiryDate={overview.expiryDate}
          expiryTime={overview.expiryTime}
          onSave={(premiere) => submit(premiere)}
          onClose={() => setScheduling(false)}
        />
      )}

      {outcome && (
        <PublishSuccessModal
          link={access === "public" ? outcome.link : null}
          premiere={outcome.premiere}
          // An edited assessment goes back to its own page.
          onDone={() =>
            router.push(
              editingId ? assessmentPath(editingId) : ASSESSMENT_PORTAL_PATH,
            )
          }
        />
      )}
    </>
  );
};

export default ReviewStep;
