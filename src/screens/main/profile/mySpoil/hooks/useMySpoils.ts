"use client";

import { useCallback, useMemo } from "react";

import {
  type InfiniteData,
  type QueryKey,
  useInfiniteQuery,
} from "@tanstack/react-query";

import type { ApiErrorResponse } from "@spt/types/error";
import api from "@spt/utils/apiClient";
import type { SpoilDatum } from "@spt/utils/spoils";

import { isSpoilExpired, parseApiDate } from "../helpers";

import type { MySpoilTabId } from "../../types";
import type { AxiosError } from "axios";

export const MY_SPOILS_PER_PAGE = 30;

// Starts with "all-spoils", so every invalidation of the spoils lists
// (the card actions, publishing from the editor) also reloads these tabs.
export const MY_SPOILS_QUERY_KEY = ["all-spoils", "my-spoils"] as const;

type SourceId = "approved" | "pending" | "unpublished" | "drafts";

interface SpoilsSource {
  id: SourceId;
  /** Sent after tutor_id and before per_page/page, in the mobile app's order. */
  filters: Record<string, string | number>;
  /** What the list is missing when this request fails. */
  label: string;
}

// The mobile app's GET /spoils requests for each tab. `is_draft` goes out as
// the words true/false, as mobile sends it; the API filters true/1 and
// false/0 identically (checked on staging and production, 2026-11-25).
//
// Note: the API fills in any of status / is_active / is_draft left out with
// status=1, is_active=1, is_draft=false.
//
// Drafts also sends is_active=0 (the mobile trace doesn't), so drafts made
// inactive by "Withdraw from review" are listed. Drafts saved from the editor
// are stored with is_active=1, and this request leaves those out.
const TAB_SOURCES: Record<MySpoilTabId, SpoilsSource[]> = {
  // Two requests, merged: approved and pending review.
  published: [
    { id: "approved", filters: { status: 1 }, label: "published Spoylz" },
    {
      id: "pending",
      filters: { status: 0, is_draft: "false" },
      label: "Spoylz pending review",
    },
  ],
  unpublished: [
    { id: "unpublished", filters: { is_active: 0 }, label: "unpublished Spoylz" },
  ],
  drafts: [
    {
      id: "drafts",
      filters: { is_active: 0, status: 0, is_draft: "true" },
      label: "drafts",
    },
  ],
};

interface SpoilsPage {
  items: SpoilDatum[];
  page: number;
  hasMore: boolean;
}

interface PaginationFields {
  data?: unknown;
  current_page?: unknown;
  last_page?: unknown;
  next_page_url?: unknown;
}

const toNumber = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
};

const hasMorePages = (pagination: PaginationFields, count: number, page: number) => {
  if (count === 0) return false;

  const current = toNumber(pagination.current_page);

  // The API answered with a different page than the one asked for, i.e. it
  // ignored `page`. Stop rather than load the same page again.
  if (current !== null && current !== page) return false;

  const last = toNumber(pagination.last_page);

  if (current !== null && last !== null) return current < last;
  if ("next_page_url" in pagination) return Boolean(pagination.next_page_url);

  return count >= MY_SPOILS_PER_PAGE;
};

// The list sits at `data.data` (paginated) or directly at `data` when that is
// an array.
const toSpoilsPage = (body: unknown, page: number): SpoilsPage => {
  const container = (body as { data?: unknown } | null | undefined)?.data;

  if (Array.isArray(container)) {
    const items = container as SpoilDatum[];

    return { items, page, hasMore: items.length >= MY_SPOILS_PER_PAGE };
  }

  const pagination = (container ?? {}) as PaginationFields;
  const items = Array.isArray(pagination.data)
    ? (pagination.data as SpoilDatum[])
    : [];

  return { items, page, hasMore: hasMorePages(pagination, items.length, page) };
};

const useSpoilsSource = (source: SpoilsSource | undefined, tutorId: number | null) =>
  useInfiniteQuery<
    SpoilsPage,
    AxiosError<ApiErrorResponse>,
    InfiniteData<SpoilsPage, number>,
    QueryKey,
    number
  >({
    queryKey: [...MY_SPOILS_QUERY_KEY, tutorId, source?.id ?? null],
    queryFn: async ({ pageParam }) => {
      if (!source || tutorId === null) {
        throw new Error("There is no signed-in tutor to load Spoylz for.");
      }

      const response = await api.get("spoils", {
        params: {
          tutor_id: tutorId,
          ...source.filters,
          per_page: MY_SPOILS_PER_PAGE,
          page: pageParam,
        },
      });

      return toSpoilsPage(response.data, pageParam);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;

      // A page that brings nothing new means the API is repeating itself.
      const earlier = new Set(
        allPages.slice(0, -1).flatMap((page) => page.items.map((spoil) => spoil.id)),
      );

      return lastPage.items.some((spoil) => !earlier.has(spoil.id))
        ? lastPage.page + 1
        : undefined;
    },
    // tutor_id is the signed-in user's id: without it, nothing is requested.
    enabled: Boolean(source) && tutorId !== null,
  });

const createdAtTime = (spoil: SpoilDatum) =>
  parseApiDate(spoil.created_at)?.getTime() ?? 0;

// Pending review (status 0) first, then newest first.
const comparePublished = (a: SpoilDatum, b: SpoilDatum) => {
  const pendingFirst =
    (Number(a.status) === 0 ? 0 : 1) - (Number(b.status) === 0 ? 0 : 1);

  return pendingFirst || createdAtTime(b) - createdAtTime(a);
};

const getErrorMessage = (error: AxiosError<ApiErrorResponse> | null | undefined) =>
  error?.response?.data?.message ||
  error?.message ||
  "We couldn't load your Spoylz. Please try again.";

/**
 * The signed-in tutor's spoils for one My Spoylz tab, page by page. The
 * Published tab merges two requests, each paged on its own.
 */
export const useMySpoils = (tab: MySpoilTabId, tutorId: number | null) => {
  const sources = TAB_SOURCES[tab];
  const isMerged = sources.length > 1;
  const first = useSpoilsSource(sources[0], tutorId);
  const second = useSpoilsSource(sources[1], tutorId);
  const queries = isMerged ? [first, second] : [first];

  const firstPages = first.data?.pages;
  const secondPages = isMerged ? second.data?.pages : undefined;

  const spoils = useMemo(() => {
    // Keeps the first copy of each id, so a spoil that shifts onto the next
    // page while paging is not shown twice.
    const byId = new Map<SpoilDatum["id"], SpoilDatum>();

    for (const page of [...(firstPages ?? []), ...(secondPages ?? [])]) {
      for (const spoil of page.items) {
        if (!byId.has(spoil.id)) byId.set(spoil.id, spoil);
      }
    }

    const merged = [...byId.values()];

    if (tab !== "published") return merged;

    // Spoils with no expiry date, or one that can't be read, are kept.
    return merged
      .filter((spoil) => !isSpoilExpired(spoil.expires_at))
      .sort(comparePublished);
  }, [tab, firstPages, secondPages]);

  const firstCanLoadMore = Boolean(
    first.hasNextPage && !first.isFetching && !first.isError,
  );
  const secondCanLoadMore = Boolean(
    isMerged && second.hasNextPage && !second.isFetching && !second.isError,
  );
  const { fetchNextPage: fetchFirstNextPage } = first;
  const { fetchNextPage: fetchSecondNextPage } = second;

  // Each request keeps its own page number and has-more; load whichever have
  // more. A request that failed waits for an explicit retry.
  const loadMore = useCallback(() => {
    if (firstCanLoadMore) void fetchFirstNextPage();
    if (secondCanLoadMore) void fetchSecondNextPage();
  }, [firstCanLoadMore, secondCanLoadMore, fetchFirstNextPage, fetchSecondNextPage]);

  const failed = queries
    .map((query, index) => ({ query, source: sources[index] }))
    .filter(({ query }) => query.isError);

  const retry = () => {
    for (const { query } of failed) {
      void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch());
    }
  };

  return {
    spoils,
    isLoading: queries.some((query) => query.isLoading),
    /** Every request failed and there is nothing to show. */
    isError:
      failed.length === queries.length && queries.every((query) => !query.data),
    errorMessage: getErrorMessage(failed[0]?.query.error),
    /** Requests that failed outright, while others loaded: the list is partial. */
    missingLabels: failed
      .filter(({ query }) => !query.isFetchNextPageError)
      .map(({ source }) => source.label),
    loadMoreFailed: failed.some(({ query }) => query.isFetchNextPageError),
    retry,
    isRetrying: failed.some(({ query }) => query.isFetching),
    hasNextPage: queries.some((query) => query.hasNextPage),
    isFetchingNextPage: queries.some((query) => query.isFetchingNextPage),
    loadMore,
  };
};

export default useMySpoils;
