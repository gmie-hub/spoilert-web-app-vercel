import {
  type AssessmentType,
  type KnownAssessmentType,
  isKnownAssessmentType,
} from "./content";

/** A type-specific question on the Overview step, stored under `key`. */
export interface OverviewField {
  key: string;
  label: string;
  placeholder: string;
  /** May stay blank; every other field must be filled before continuing. */
  optional?: boolean;
  /** The label on the review screen, where it differs from the form's. */
  reviewLabel?: string;
  /** The label on a published assessment's own page, where it differs. */
  detailLabel?: string;
}

// Fields with the same key carry their answer over if the creator goes back
// and picks a different type that asks the same thing.
const COMPANY: OverviewField = {
  key: "company",
  label: "Company",
  placeholder: "Enter the name of your company",
};

const DEPARTMENT: OverviewField = {
  key: "department",
  label: "Department",
  placeholder: "Enter the department name",
  optional: true,
};

const INSTITUTION: OverviewField = {
  key: "institution",
  label: "Institution",
  placeholder: "Enter the name of your school or institution",
};

// Examinations and continuous assessments are set the same way.
const ACADEMIC_FIELDS: OverviewField[] = [
  {
    key: "courseCode",
    label: "Course Code",
    placeholder: "Enter the course code",
  },
  INSTITUTION,
  {
    key: "faculty",
    label: "Faculty/ College",
    reviewLabel: "Faculty",
    detailLabel: "Faculty or College",
    placeholder: "Enter the faculty or college name",
  },
  DEPARTMENT,
  { key: "level", label: "Level", placeholder: "Enter level" },
  {
    key: "semester",
    label: "Semester",
    placeholder: "Enter the semester for the exam",
  },
];

// Shown between the title and the description.
const OVERVIEW_FIELDS: Record<KnownAssessmentType, OverviewField[]> = {
  "job-recruitment": [
    COMPANY,
    {
      key: "jobRole",
      label: "Job Title or Job Role",
      placeholder: "Enter the job title or job role",
    },
    DEPARTMENT,
  ],
  "job-promotion": [
    COMPANY,
    {
      key: "targetRole",
      label: "Target Role",
      placeholder: "Enter the new promotion role",
    },
    {
      key: "promotionLevel",
      label: "Promotion Level",
      placeholder: "Enter the job level for the promotion",
    },
    DEPARTMENT,
  ],
  examination: ACADEMIC_FIELDS,
  "continuous-assessment": ACADEMIC_FIELDS,
  "training-assessment": [
    {
      key: "trainingName",
      label: "Training Name",
      placeholder: "Enter the name of the training",
    },
    {
      key: "organization",
      label: "Organization",
      placeholder: "Enter the name of the organization",
    },
    {
      key: "trainingDepartment",
      label: "Training Department",
      placeholder: "Enter the department name",
      optional: true,
    },
    {
      key: "trainingLevel",
      label: "Training Level",
      placeholder: "Enter the training level",
    },
  ],
  "professional-certification": [
    {
      key: "certificationName",
      label: "Certification Name",
      placeholder: "Enter the name of the certification",
    },
    {
      key: "certificationProvider",
      label: "Certification Provider",
      placeholder: "Enter the name of the certification provider",
    },
    {
      key: "certificationLevel",
      label: "Certification Level",
      placeholder: "Enter the certification level",
    },
  ],
  "practice-test": [
    {
      key: "subject",
      label: "Subject/Course",
      placeholder: "Enter the name of the subject or course",
    },
    INSTITUTION,
  ],
  other: [
    {
      key: "purpose",
      label: "Assessment Purpose",
      placeholder: "What is the purpose of this assessment?",
    },
    {
      key: "institutionOrOrganization",
      label: "Institution or Organization",
      placeholder: "Enter the name of your institution or organization",
    },
  ],
};

// A type the API adds that the app has no questions for yet is asked what
// "Other" asks: its purpose, and who it is for.
export const getOverviewFields = (type: AssessmentType): OverviewField[] =>
  isKnownAssessmentType(type) ? OVERVIEW_FIELDS[type] : OVERVIEW_FIELDS.other;

/**
 * The type whose questions a set of answers (by field key) belongs to: the
 * first that asks every one of them. Null when none does. For an assessment
 * whose type isn't named, such as the details the learner's page reads.
 */
export const typeAskingFor = (keys: string[]): KnownAssessmentType | null => {
  if (keys.length === 0) return null;

  const types = Object.keys(OVERVIEW_FIELDS) as KnownAssessmentType[];

  return (
    types.find((type) => {
      const asked = new Set(OVERVIEW_FIELDS[type].map((field) => field.key));
      return keys.every((key) => asked.has(key));
    }) ?? null
  );
};

// Fields the review screen shows side by side, by key and in the order they
// appear there. Any field not listed has a row to itself.
const REVIEW_PAIRS: Partial<Record<KnownAssessmentType, string[][]>> = {
  examination: [["semester", "level"]],
  "continuous-assessment": [["semester", "level"]],
};

/** The type's fields grouped into the rows the review screen shows. */
export const getReviewRows = (type: AssessmentType): OverviewField[][] => {
  const fields = getOverviewFields(type);
  const pairs = (isKnownAssessmentType(type) && REVIEW_PAIRS[type]) || [];
  const placed = new Set<string>();
  const rows: OverviewField[][] = [];

  fields.forEach((field) => {
    if (placed.has(field.key)) return;

    const pair = pairs.find((keys) => keys.includes(field.key));
    const members = pair
      ? pair
          .map((key) => fields.find((candidate) => candidate.key === key))
          .filter((member): member is OverviewField => member !== undefined)
      : [field];

    members.forEach((member) => placed.add(member.key));
    rows.push(members);
  });

  return rows;
};

interface AdditionalInfoCopy {
  /** The sentence ending "…extra details like <examples>" on the panel. */
  examples: string;
  /** Ticked by default when "Request Additional Information" is switched on. */
  defaults: string[];
}

// Practice tests and "Other", plus the fallback for any type added later.
const DEFAULT_ADDITIONAL_INFO: AdditionalInfoCopy = {
  examples: "candidate ID etc",
  defaults: ["Candidate ID"],
};

const ADDITIONAL_INFO: Partial<Record<KnownAssessmentType, AdditionalInfoCopy>> = {
  "job-recruitment": {
    examples: "candidate ID, Phone Number etc",
    defaults: ["Candidate ID", "Job Role"],
  },
  "job-promotion": {
    examples: "employee ID, current role etc",
    defaults: ["Employee ID", "Current Role"],
  },
  examination: {
    examples: "matric number etc",
    defaults: ["Matric Number"],
  },
  "continuous-assessment": {
    examples: "matric number etc",
    defaults: ["Matric Number"],
  },
  "training-assessment": {
    examples: "trainee ID etc",
    defaults: ["Trainee ID"],
  },
  "professional-certification": {
    examples: "candidate ID etc",
    defaults: ["Candidate ID"],
  },
};

const additionalInfoFor = (type: AssessmentType | null): AdditionalInfoCopy =>
  (isKnownAssessmentType(type) && ADDITIONAL_INFO[type]) ||
  DEFAULT_ADDITIONAL_INFO;

export const additionalInfoExamples = (type: AssessmentType | null) =>
  additionalInfoFor(type).examples;

// The details a creator can ask participants for, ticked by default when
// "Request Additional Information" is switched on.
export const defaultInfoFieldLabels = (type: AssessmentType | null) =>
  additionalInfoFor(type).defaults;
