import {
  BookOpenIcon,
  BriefcaseIcon,
  CertificateIcon,
  ClipboardIcon,
  CubeIcon,
  DocumentIcon,
  ExportIcon,
  GraduationCapIcon,
  type IconComponent,
  OverlapIcon,
  SlidersIcon,
  TrackIcon,
  UsersIcon,
} from "./icons";

export const ASSESSMENT_PORTAL_PATH = "/create-spoils/assessment-portal";
export const CREATE_ASSESSMENT_PATH = `${ASSESSMENT_PORTAL_PATH}/create`;

export interface PortalFeature {
  title: string;
  description: string;
  icon: IconComponent;
  /** Spans the full width of the grid instead of sitting in a column. */
  wide?: boolean;
}

export const PORTAL_FEATURES: PortalFeature[] = [
  {
    title: "Create Tailored Assessment",
    description:
      "Build assessments for job interviews, promotion exams, continuous assessment tests, professional certifications, practice tests, and more.",
    icon: ClipboardIcon,
  },
  {
    title: "Invite participants",
    description:
      "Invite participants or share assessment links, making it easy for candidates, students, or employees to access.",
    icon: UsersIcon,
  },
  {
    title: "Track and manage participation",
    description:
      "Track who has started or completed an assessment and easily manage a large amount of participants from one place.",
    icon: TrackIcon,
  },
  {
    title: "Evaluate performance",
    description:
      "Review participant results, filter and rank performance, and track assessment results.",
    icon: SlidersIcon,
  },
  {
    title: "Export results and reports",
    description:
      "Download assessment results and reports for further analysis, record-keeping, or sharing.",
    icon: ExportIcon,
    wide: true,
  },
];

/**
 * An assessment type, by its slug in kebab case ("job-recruitment"). The API
 * decides which types exist (`GET /assessments/types`), so any slug can come.
 */
export type AssessmentType = string;

/** The types the create flow has its own questions, icon and wording for. */
export type KnownAssessmentType =
  | "job-recruitment"
  | "job-promotion"
  | "examination"
  | "continuous-assessment"
  | "training-assessment"
  | "professional-certification"
  | "practice-test"
  | "other";

/** One card on the "Assessment Type" step, from `GET /assessments/types`. */
export interface AssessmentTypeOption {
  /** The API's id for the type; null when it didn't send one. */
  id: string | null;
  value: AssessmentType;
  title: string;
  description: string;
  icon: IconComponent;
}

interface TypeCopy {
  title: string;
  description: string;
  icon: IconComponent;
}

// The design's icon and wording for each type the app knows. The API's own
// name and description come first; these fill in what it leaves out.
const TYPE_COPY: Record<KnownAssessmentType, TypeCopy> = {
  "job-recruitment": {
    title: "Job Recruitment",
    description: "Evaluate applicants for interviews and candidate screening.",
    icon: BriefcaseIcon,
  },
  "job-promotion": {
    title: "Job Promotion",
    description: "Evaluate employees for promotion and career progression.",
    icon: CubeIcon,
  },
  examination: {
    title: "Examination",
    description:
      "Conduct formal school, university or organizational examinations.",
    icon: BookOpenIcon,
  },
  "continuous-assessment": {
    title: "Continuous Assessment",
    description: "Create CA tests, quizzes and regular academic assessments.",
    icon: DocumentIcon,
  },
  "training-assessment": {
    title: "Training Assessment",
    description: "Evaluate employee or learner understanding after training.",
    icon: GraduationCapIcon,
  },
  "professional-certification": {
    title: "Professional Certification",
    description: "Test knowledge and competency for certification.",
    icon: CertificateIcon,
  },
  "practice-test": {
    title: "Practice Test",
    description:
      "Create mock exams, JAMB practice tests, other preparation tests.",
    icon: ClipboardIcon,
  },
  other: {
    title: "Other",
    description:
      "Create an assessment for a use case outside the predefined categories.",
    icon: OverlapIcon,
  },
};

export const isKnownAssessmentType = (
  type: AssessmentType | null | undefined,
): type is KnownAssessmentType =>
  typeof type === "string" &&
  Object.prototype.hasOwnProperty.call(TYPE_COPY, type);

/** The design's wording and icon for a type; null for one the app doesn't know. */
export const assessmentTypeCopy = (type: AssessmentType | null | undefined) =>
  isKnownAssessmentType(type) ? TYPE_COPY[type] : null;

/** The API's slug as the app keeps it: "job_promotion" → "job-promotion". */
export const toAssessmentTypeValue = (slug: string | null | undefined) =>
  (slug ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * A type's name where the API's list isn't at hand: the design's title, or the
 * slug read as words ("interview-prep" → "Interview Prep").
 */
export const assessmentTypeTitle = (type: AssessmentType | null | undefined) =>
  assessmentTypeCopy(type)?.title ??
  (type ?? "")
    .split("-")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");

export const ASSESSMENT_STEPS = [
  "Assessment Type",
  "Overview",
  "Add Questions",
  "Access & Participants",
  "Review, Access & Publish",
];

export const MAX_TIME_LIMIT_DIGITS = 4;

export type QuestionType = "multiple-choice" | "fill-in-the-blank";

export interface QuestionTypeOption {
  value: QuestionType;
  /** In the type dropdown. */
  label: string;
  /** Under the question in the list. */
  listLabel: string;
}

export const QUESTION_TYPES: QuestionTypeOption[] = [
  {
    value: "multiple-choice",
    label: "Multiple Choice Questions",
    listLabel: "Multiple choice question",
  },
  {
    value: "fill-in-the-blank",
    label: "Fill in the Blank",
    listLabel: "Fill in the blank question",
  },
];

/** How a question's type reads under it in a list. */
export const questionListLabel = (type: QuestionType) =>
  QUESTION_TYPES.find((option) => option.value === type)?.listLabel ?? "";

export const MIN_QUESTION_OPTIONS = 2;
export const MAX_QUESTION_OPTIONS = 4;
export const MAX_POINTS_DIGITS = 3;

export type AssessmentAccess = "public" | "private";

export interface AccessOption {
  value: AssessmentAccess;
  title: string;
  description: string;
}

export const ACCESS_OPTIONS: AccessOption[] = [
  {
    value: "public",
    title: "Public",
    description:
      "Anyone on Spoilert can access this assessment on the app or through the link",
  },
  {
    value: "private",
    title: "Private",
    description:
      "Only participants added by the tutor can access and take the assessment.",
  },
];

export const MAX_UPLOAD_MB = 20;

export const QUESTION_TYPE_HINT =`For multiple choice questions, you can add a minimum of two options and a maximum of ${MAX_QUESTION_OPTIONS} options`;
