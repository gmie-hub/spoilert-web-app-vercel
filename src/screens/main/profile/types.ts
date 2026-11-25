import type { IconType } from "react-icons";

export type ProfileNavItemId =
  | "profile-details"
  | "spoil-stats"
  | "verify-certificate"
  | "my-bookmarks"
  | "my-assessments"
  | "my-spoils"
  | "assessment-created"
  | "spoil-performance-analytics"
  | "my-sponsorships"
  | "my-promotions"
  | "earnings-breakdown"
  | "transaction-history"
  | "manage-bank-account"
  | "change-password"
  | "faqs"
  | "customer-support"
  | "delete-my-account"
  | "log-out";

export interface ProfileNavItem {
  id: ProfileNavItemId;
  label: string;
  href?: string;
  icon: IconType;
  tutorOnly?: boolean;
}

export interface ProfileNavGroup {
  title: string;
  items: ProfileNavItem[];
}

export type MySpoilTabId = "published" | "unpublished" | "drafts";

/** The status changes a tutor can make to their own spoil (POST /spoils/{id}). */
export type MySpoilAction = "publish" | "republish" | "withdraw" | "unpublish";

export interface MySpoilTabOption {
  id: MySpoilTabId;
  label: string;
}

export interface ProfileDisplay {
  name: string;
  handle: string;
  followersLabel: string;
  avatar: string | null;
  initials: string;
}
