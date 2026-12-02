import api from "@spt/utils/apiClient";

import {
  type AssessmentTypeOption,
  assessmentTypeCopy,
  toAssessmentTypeValue,
} from "./content";
import { ClipboardIcon } from "./icons";

/**
 * One type as `GET /assessments/types` sends it. The response hasn't been seen
 * yet, so the usual names are all read: `name` or `title`, and the `slug` (or,
 * without one, the name) is what the create flow keys the type by.
 */
interface ApiAssessmentType {
  id?: number | string | null;
  name?: string | null;
  title?: string | null;
  slug?: string | null;
  description?: string | null;
}

interface AssessmentTypesResponse {
  status?: boolean;
  message?: string;
  error?: string;
  /** The list, or a page of it with the list in `data.data`. */
  data?: ApiAssessmentType[] | { data?: ApiAssessmentType[] | null } | null;
}

const LOAD_FAILED = "We couldn't load the assessment types. Please try again.";

const listOf = (data: AssessmentTypesResponse["data"]): ApiAssessmentType[] => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
};

const textOf = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

const toOption = (raw: ApiAssessmentType): AssessmentTypeOption | null => {
  const name = textOf(raw?.name) || textOf(raw?.title);
  const value = toAssessmentTypeValue(textOf(raw?.slug) || name);
  if (!value) return null;

  const copy = assessmentTypeCopy(value);
  const title = name || copy?.title;
  if (!title) return null;

  return {
    id:
      raw.id === null || raw.id === undefined || raw.id === ""
        ? null
        : String(raw.id),
    value,
    title,
    description: textOf(raw.description) || copy?.description || "",
    icon: copy?.icon ?? ClipboardIcon,
  };
};

/**
 * The types a creator can choose from (`GET /assessments/types`), in the API's
 * order. Throws a readable `Error` when the request fails.
 */
export const fetchAssessmentTypes = async (): Promise<AssessmentTypeOption[]> => {
  let data: AssessmentTypesResponse;

  try {
    ({ data } = await api.get<AssessmentTypesResponse>("/assessments/types"));
  } catch {
    throw new Error(LOAD_FAILED);
  }

  // The API can report a failure in a 200 body as well.
  if (data?.status === false) throw new Error(LOAD_FAILED);

  // One card per type, even if the API lists a slug twice.
  const seen = new Set<string>();

  return listOf(data?.data)
    .map(toOption)
    .filter((option): option is AssessmentTypeOption => {
      if (!option || seen.has(option.value)) return false;

      seen.add(option.value);
      return true;
    });
};
