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

export type AssessmentType =
  | "job-recruitment"
  | "job-promotion"
  | "examination"
  | "continuous-assessment"
  | "training-assessment"
  | "professional-certification"
  | "practice-test"
  | "other";

export interface AssessmentTypeOption {
  value: AssessmentType;
  title: string;
  description: string;
  icon: IconComponent;
}

export const ASSESSMENT_TYPES: AssessmentTypeOption[] = [
  {
    value: "job-recruitment",
    title: "Job Recruitment",
    description: "Evaluate applicants for interviews and candidate screening.",
    icon: BriefcaseIcon,
  },
  {
    value: "job-promotion",
    title: "Job Promotion",
    description: "Evaluate employees for promotion and career progression.",
    icon: CubeIcon,
  },
  {
    value: "examination",
    title: "Examination",
    description:
      "Conduct formal school, university or organizational examinations.",
    icon: BookOpenIcon,
  },
  {
    value: "continuous-assessment",
    title: "Continuous Assessment",
    description: "Create CA tests, quizzes and regular academic assessments.",
    icon: DocumentIcon,
  },
  {
    value: "training-assessment",
    title: "Training Assessment",
    description: "Evaluate employee or learner understanding after training.",
    icon: GraduationCapIcon,
  },
  {
    value: "professional-certification",
    title: "Professional Certification",
    description: "Test knowledge and competency for certification.",
    icon: CertificateIcon,
  },
  {
    value: "practice-test",
    title: "Practice Test",
    description:
      "Create mock exams, JAMB practice tests, other preparation tests.",
    icon: ClipboardIcon,
  },
  {
    value: "other",
    title: "Other",
    description:
      "Create an assessment for a use case outside the predefined categories.",
    icon: OverlapIcon,
  },
];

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
