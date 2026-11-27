"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthStore } from "@spt/store/authStore";

import { fetchAssessmentOverview } from "./takeAssessmentApi";

export const useAssessmentOverview = (
  id: string,
  accessToken: string | null = null,
) => {
  const userId = useAuthStore((state) => state.user?.id);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["assessment-overview", id, accessToken, userId ?? null],
    queryFn: () => fetchAssessmentOverview(id, accessToken),
    // A private assessment is asked for as the signed-in learner, so wait until
    // the saved login has loaded.
    enabled: Boolean(hasHydrated),
    // Forgotten as soon as the page is left, so coming back after an attempt
    // loads afresh rather than showing a moment of the old attempt count.
    gcTime: 0,
  });

  return {
    overview: data ?? null,
    // `isPending` so the skeleton stays up while the login loads, instead of
    // flashing "not available".
    isLoading: isPending,
    isError,
    errorMessage:
      error instanceof Error && error.message
        ? error.message
        : "We couldn't load this assessment.",
  };
};
