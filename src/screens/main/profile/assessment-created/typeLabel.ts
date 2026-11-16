import {
  ASSESSMENT_TYPES,
  type AssessmentType,
} from "@spt/screens/main/assessmentPortal/content";

/** "job-recruitment" → "Job Recruitment". */
export const assessmentTypeLabel = (type: AssessmentType) =>
  ASSESSMENT_TYPES.find((option) => option.value === type)?.title ?? "";
