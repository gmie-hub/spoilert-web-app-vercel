import type { SpoilDatum } from "@spt/utils/spoils";

import type { MySpoilAction, MySpoilTabId } from "../types";

// The API sends flags as booleans or 0/1 depending on the endpoint.
export const isFlagOn = (value: unknown) => value === true || Number(value) === 1;

export const isSpoilDraft = (spoil: Pick<SpoilDatum, "is_draft">) =>
  isFlagOn(spoil.is_draft);

/**
 * The status change a spoil offers, following the mobile app: a draft can be
 * published (it goes to review); an inactive spoil (what the Unpublished tab
 * lists) can be republished; one pending review (status 0) can be withdrawn;
 * a published one (status 1) can be unpublished.
 */
export const getSpoilStatusAction = (
  spoil: Pick<SpoilDatum, "status" | "is_active" | "is_draft">,
): MySpoilAction | null => {
  if (isSpoilDraft(spoil)) return "publish";
  if (!isFlagOn(spoil.is_active)) return "republish";

  const status = Number(spoil.status);

  if (status === 0) return "withdraw";
  if (status === 1) return "unpublish";

  return null;
};

export const getMySpoilStatusLabel = (
  tab: MySpoilTabId,
  spoil: SpoilDatum,
) => {
  if (tab === "drafts") {
    return spoil.premiere_at ? "Scheduled" : "Draft";
  }

  if (isSpoilDraft(spoil)) {
    return "Draft";
  }

  if (!isFlagOn(spoil.is_active)) {
    return "Unpublished";
  }

  return Number(spoil.status) === 0 ? "Pending Review" : "Published";
};

const toPlainText = (value?: string | null) =>
  value
    ? value
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
    : "";

/**
 * Matches a loaded spoil against an already lower-cased search term, by title,
 * description and category name (what the mobile app searches). Markup in the
 * description is ignored so "div" or "strong" don't match every spoil.
 */
export const matchesSpoilSearch = (spoil: SpoilDatum, normalizedSearch: string) =>
  [spoil.title, toPlainText(spoil.description), spoil.category?.name].some(
    (value) => value?.toLowerCase().includes(normalizedSearch),
  );

export const formatSpoilPrice = (spoil: SpoilDatum) => {
  if (spoil.pricing === "free") {
    return "Free";
  }

  const amount = spoil.display_amount ?? spoil.amount ?? 0;

  return `N${amount.toLocaleString()}`;
};

export const getSpoilMeta = (spoil: SpoilDatum) => ({
  institution: spoil.institution || "",
  category: spoil.category?.name || "",
  likes: spoil.likes_count ?? 0,
  shares: spoil.shares_count ?? 0,
  learners: spoil.enrolled_users ?? 0,
});

/**
 * Parses an API date. Some arrive as "YYYY-MM-DD HH:mm:ss", which Safari
 * rejects because of the space, so that form is read as ISO local time.
 * Returns null when the value is missing or unreadable.
 */
export const parseApiDate = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const date = new Date(
    /^\d{4}-\d{2}-\d{2} \d/.test(value) ? value.replace(" ", "T") : value,
  );

  return Number.isNaN(date.getTime()) ? null : date;
};

const getOrdinalSuffix = (value: number) => {
  const remainder = value % 100;

  if (remainder >= 11 && remainder <= 13) {
    return "th";
  }

  switch (value % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
};

export const formatScheduledSpoilDate = (dateValue?: string | null) => {
  const date = parseApiDate(dateValue);

  if (!date) {
    return "Not scheduled yet";
  }

  const month = date.toLocaleString("en-US", { month: "short" });
  const day = date.getDate();
  const year = date.getFullYear();
  const time = date.toLocaleString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return `${month} ${day}${getOrdinalSuffix(day)}, ${year}, ${time}`;
};

/** True only when `expires_at` is a readable date in the past. */
export const isSpoilExpired = (dateValue?: string | null) => {
  const date = parseApiDate(dateValue);

  return date ? date.getTime() < Date.now() : false;
};
