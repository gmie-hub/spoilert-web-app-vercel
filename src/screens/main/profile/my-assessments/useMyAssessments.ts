"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthStore } from "@spt/store/authStore";

import { fetchMyAssessments } from "./myAssessmentsApi";

export const useMyAssessments = () => {
  const userId = useAuthStore((state) => state.user?.id);

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["my-assessments", userId],
    queryFn: fetchMyAssessments,
    enabled: Boolean(userId),
  });

  return {
    assessments: data ?? [],
    // `isPending` rather than `isLoading`: until the signed-in user is known the
    // query waits, and the page should keep showing its skeleton instead of
    // flashing "no assessments" for that moment.
    isLoading: isPending,
    isError,
    errorMessage:
      error instanceof Error && error.message
        ? error.message
        : "We couldn't load your assessments.",
  };
};
