"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthStore } from "@spt/store/authStore";

import { fetchAssessmentOverview } from "./takeAssessmentApi";

export const useAssessmentOverview = (id: string) => {
  const userId = useAuthStore((state) => state.user?.id);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["assessment-overview", id, userId ?? null],
    queryFn: () => fetchAssessmentOverview(id),
    // A private assessment is asked for as the signed-in learner, so wait until
    // the saved login has loaded.
    enabled: Boolean(hasHydrated),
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
