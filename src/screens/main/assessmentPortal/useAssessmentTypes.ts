"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchAssessmentTypes } from "./assessmentTypesApi";

export const ASSESSMENT_TYPES_QUERY_KEY = ["assessment-types"];

// The list rarely changes, so it is read once and shared by the steps that
// need it (the cards, and the chosen type's name on the later steps).
export const useAssessmentTypes = () => {
  const { data, isPending, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ASSESSMENT_TYPES_QUERY_KEY,
    queryFn: fetchAssessmentTypes,
    staleTime: 10 * 60 * 1000,
  });

  return {
    types: data ?? [],
    isLoading: isPending,
    isError,
    errorMessage:
      error instanceof Error && error.message
        ? error.message
        : "We couldn't load the assessment types.",
    retry: () => void refetch(),
    isRetrying: isRefetching,
  };
};
