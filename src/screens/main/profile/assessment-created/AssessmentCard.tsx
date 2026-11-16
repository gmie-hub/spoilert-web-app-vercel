"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import {
  CalendarIcon,
  ChevronRightIcon,
  type IconComponent,
  UsersIcon,
} from "@spt/screens/main/assessmentPortal/icons";

import { StatusBadge, TypeChip } from "./badges";
import Countdown from "./Countdown";
import { formatCardDate } from "./format";
import { assessmentPath } from "./paths";

import type { CreatedAssessment } from "./types";

const FooterItem = ({
  icon: Icon,
  children,
  accent = false,
}: {
  icon: IconComponent;
  children: ReactNode;
  accent?: boolean;
}) => (
  <span
    className={`flex items-center gap-1.5 whitespace-nowrap ${
      accent ? "text-[#1AA3D9]" : "text-gray-darker"
    }`}
  >
    <Icon size={16} className="shrink-0" />
    {children}
  </span>
);

// What the bottom row says depends on where the assessment is in its life: a
// scheduled one counts down, a draft says when it was last saved, and the rest
// say how many people were invited and when the assessment ends.
const CardFooter = ({ assessment }: { assessment: CreatedAssessment }) => {
  const { status, scheduledFor, updatedAt, expiresAt, participantCount } =
    assessment;

  if (status === "scheduled") {
    return scheduledFor ? (
      <FooterItem icon={CalendarIcon} accent>
        <Countdown target={scheduledFor} />
      </FooterItem>
    ) : null;
  }

  if (status === "draft") {
    return updatedAt ? (
      <FooterItem icon={CalendarIcon}>
        Last Updated: {formatCardDate(updatedAt)}
      </FooterItem>
    ) : null;
  }

  return (
    <>
      <FooterItem icon={UsersIcon}>{participantCount} participants</FooterItem>
      {expiresAt && (
        <FooterItem icon={CalendarIcon}>{formatCardDate(expiresAt)}</FooterItem>
      )}
    </>
  );
};

// Every card is the same size: the title always keeps room for two lines and
// the organisation line keeps its row when there is none.
const AssessmentCard = ({ assessment }: { assessment: CreatedAssessment }) => (
  <Link
    href={assessmentPath(assessment.id)}
    className="flex h-full flex-col rounded-xl border border-gray-lightest bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-shadow hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)]"
  >
    <div className="flex items-start gap-2">
      <h3 className="line-clamp-2 min-h-12 min-w-0 flex-1 text-base font-semibold leading-6 text-black">
        {assessment.title}
      </h3>

      <span className="mt-0.5 shrink-0">
        <StatusBadge status={assessment.status} />
      </span>
      <ChevronRightIcon
        size={20}
        className="mt-0.5 shrink-0 text-gray-darkest"
      />
    </div>

    <div className="mt-2">
      <TypeChip type={assessment.type} />
    </div>

    <p className="mt-1 h-[18px] truncate text-xs leading-[18px] text-gray">
      {assessment.organization}
    </p>

    <p className="mt-1.5 text-sm leading-5 text-gray">
      {assessment.questionCount} Questions · {assessment.timeLimitMinutes} mins
    </p>

    <div className="mt-auto flex min-h-[35px] items-end gap-3 border-t border-gray-lightest pt-3.5 text-sm leading-5">
      <CardFooter assessment={assessment} />
    </div>
  </Link>
);

export default AssessmentCard;
