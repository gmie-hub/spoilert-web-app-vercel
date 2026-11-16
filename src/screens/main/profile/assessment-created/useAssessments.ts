"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { AssessmentAccess } from "@spt/screens/main/assessmentPortal/content";
import { useAuthStore } from "@spt/store/authStore";
import type { Participant } from "@spt/store/createAssessmentStore";

import {
  addAssessmentParticipants,
  changeAssessmentAccess,
  fetchAssessmentResult,
  fetchAssessmentResults,
  fetchCreatedAssessment,
  fetchCreatedAssessments,
  removeAssessmentParticipant,
  updateAssessmentParticipant,
} from "./assessmentsApi";

import type { AssessmentDetail, AssessmentParticipant } from "./types";

const messageFor = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

export const useCreatedAssessments = () => {
  const userId = useAuthStore((state) => state.user?.id);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["created-assessments", userId],
    queryFn: fetchCreatedAssessments,
    enabled: Boolean(userId),
  });

  return {
    assessments: data ?? [],
    isLoading,
    isError,
    errorMessage: messageFor(error, "We couldn't load your assessments."),
    refetch,
  };
};

const detailKey = (userId: unknown, id: string) => [
  "created-assessment",
  userId,
  id,
];

export const useCreatedAssessment = (id: string) => {
  const userId = useAuthStore((state) => state.user?.id);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: detailKey(userId, id),
    queryFn: () => fetchCreatedAssessment(id),
    enabled: Boolean(userId),
  });

  return {
    assessment: data ?? null,
    isLoading,
    isError,
    errorMessage: messageFor(error, "We couldn't load this assessment."),
  };
};

// Everyone who has finished an assessment. Only read once the Results tab is
// opened, since the list can be long.
export const useAssessmentResults = (id: string) => {
  const userId = useAuthStore((state) => state.user?.id);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["assessment-results", userId, id],
    queryFn: () => fetchAssessmentResults(id),
    enabled: Boolean(userId),
  });

  return {
    results: data ?? [],
    isLoading,
    isError,
    errorMessage: messageFor(error, "We couldn't load the results."),
  };
};

export const useAssessmentResult = (id: string, resultId: string) => {
  const userId = useAuthStore((state) => state.user?.id);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["assessment-result", userId, id, resultId],
    queryFn: () => fetchAssessmentResult(id, resultId),
    enabled: Boolean(userId),
  });

  return {
    result: data ?? null,
    isLoading,
    isError,
    errorMessage: messageFor(error, "We couldn't load this result."),
  };
};

// Makes the list and any open assessment read again, for after one has been
// published, scheduled or edited.
export const useRefreshCreatedAssessments = () => {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: ["created-assessments"] });
    void queryClient.invalidateQueries({ queryKey: ["created-assessment"] });
  };
};

// Adding, editing and removing the people on a private assessment. Each one
// updates the page's copy of the list straight away, then has the assessment
// read again so the counts (total and not started) come from the server.
export const useParticipantMutations = (id: string) => {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();

  const changeList = (
    change: (list: AssessmentParticipant[]) => AssessmentParticipant[],
  ) => {
    queryClient.setQueryData<AssessmentDetail | null>(
      detailKey(userId, id),
      (current) =>
        current
          ? { ...current, participants: change(current.participants) }
          : current,
    );
    void queryClient.invalidateQueries({ queryKey: detailKey(userId, id) });
  };

  const add = useMutation({
    mutationFn: (participants: Participant[]) =>
      addAssessmentParticipants(id, participants),
    onSuccess: (added) => changeList((list) => [...list, ...added]),
  });

  const update = useMutation({
    mutationFn: (participant: Participant) =>
      updateAssessmentParticipant(id, participant),
    onSuccess: (_result, participant) =>
      changeList((list) =>
        list.map((existing) =>
          existing.id === participant.id
            ? { ...existing, name: participant.name, email: participant.email }
            : existing,
        ),
      ),
  });

  const remove = useMutation({
    mutationFn: (participantId: string) =>
      removeAssessmentParticipant(id, participantId),
    onSuccess: (_result, participantId) =>
      changeList((list) =>
        list.filter((existing) => existing.id !== participantId),
      ),
  });

  return {
    addParticipants: add.mutateAsync,
    updateParticipant: update.mutateAsync,
    removeParticipant: remove.mutateAsync,
    isRemoving: remove.isPending,
  };
};

// Changes who can take an assessment. Once it has gone through, the page's copy
// of the assessment is updated so the choice shows straight away.
export const useChangeAssessmentAccess = (id: string) => {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (access: AssessmentAccess) => changeAssessmentAccess(id, access),
    onSuccess: (_result, access) => {
      queryClient.setQueryData<AssessmentDetail | null>(
        detailKey(userId, id),
        (current) => (current ? { ...current, access } : current),
      );
    },
  });
};
