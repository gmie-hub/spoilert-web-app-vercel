"use client";

import toast from "react-hot-toast";

import {
  EyeIcon,
  LinkIcon,
  RocketIcon,
  UndoIcon,
} from "@spt/screens/main/assessmentPortal/icons";

import AccessSection from "./AccessSection";
import AssessmentDetailsGrid from "./AssessmentDetailsGrid";
import InfoBar from "./InfoBar";
import QuickActions, { type QuickAction } from "./QuickActions";
import RecentSubmissions from "./RecentSubmissions";
import StatCards from "./StatCards";

import type { AssessmentDetail } from "../types";

interface OverviewTabProps {
  assessment: AssessmentDetail;
  onSeeAllSubmissions: () => void;
}

const copyLink = async (link: string) => {
  try {
    await navigator.clipboard.writeText(link);
    toast.success("Link copied", { id: "assessment-link" });
  } catch {
    // The clipboard is unavailable on pages that aren't served securely.
    toast.error("We couldn't copy the link. Please copy it by hand.", {
      id: "assessment-link",
    });
  }
};

// What the tutor can do depends on where the assessment is: a live one can be
// pulled back, an expired one relaunched, and a public one that people can
// still reach can be shared. A draft has only been saved, so it can just be
// viewed. Viewing, unpublishing and republishing have no design yet.
const quickActionsFor = ({
  status,
  access,
  link,
}: AssessmentDetail): QuickAction[] => {
  const actions: QuickAction[] = [
    {
      label: "View",
      icon: EyeIcon,
      onClick: () => toast("Viewing the assessment is coming soon."),
    },
  ];

  if (
    access === "public" &&
    link &&
    (status === "active" || status === "scheduled")
  ) {
    actions.push({
      label: "Share",
      icon: LinkIcon,
      onClick: () => void copyLink(link),
    });
  }

  if (status === "expired") {
    actions.push({
      label: "Republish",
      icon: RocketIcon,
      onClick: () => toast("Republishing is coming soon."),
    });
  } else if (status !== "draft") {
    actions.push({
      label: "Unpublish",
      icon: UndoIcon,
      onClick: () => toast("Unpublishing is coming soon."),
    });
  }

  return actions;
};

// Results (counts and submissions) only exist once the assessment has been
// open, so a scheduled one or a draft shows the rest without them.
const OverviewTab = ({ assessment, onSeeAllSubmissions }: OverviewTabProps) => {
  const hasResults =
    assessment.status === "active" || assessment.status === "expired";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <InfoBar assessment={assessment} />
        {hasResults && <StatCards stats={assessment.stats} />}
      </div>

      <QuickActions actions={quickActionsFor(assessment)} />

      <AssessmentDetailsGrid assessment={assessment} />

      {hasResults ? (
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[638fr_578fr]">
          <AccessSection
            assessmentId={assessment.id}
            access={assessment.access}
          />
          <RecentSubmissions
            submissions={assessment.recentSubmissions}
            onSeeAll={onSeeAllSubmissions}
          />
        </div>
      ) : (
        <AccessSection assessmentId={assessment.id} access={assessment.access} />
      )}
    </div>
  );
};

export default OverviewTab;
