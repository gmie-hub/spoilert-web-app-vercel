import {
  type AssessmentType,
  assessmentTypeTitle,
} from "@spt/screens/main/assessmentPortal/content";

/** "job-recruitment" → "Job Recruitment". */
export const assessmentTypeLabel = (type: AssessmentType) =>
  assessmentTypeTitle(type);
