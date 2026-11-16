"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchPublicAssessments } from "./assessmentsApi";

// An assessment that has run out can't be started, so it isn't listed.
const isOpen = (expiresAt: string | null) =>
  !expiresAt || new Date(expiresAt).getTime() > Date.now();

export const usePublicAssessments = () => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["public-assessments"],
    queryFn: fetchPublicAssessments,
  });

  return {
    assessments: (data ?? []).filter((assessment) =>
      isOpen(assessment.expiresAt),
    ),
    isLoading,
    isError,
    errorMessage:
      error instanceof Error && error.message
        ? error.message
        : "We couldn't load the assessments.",
  };
};
